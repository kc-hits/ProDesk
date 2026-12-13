import { pool } from "../config/database.js";

interface CompletePaymentResult {
  success: boolean;
  message: string;
  payment?: {
    id: string;
    order_id: string | null;
    custom_order_id: string | null;
    amount: string;
    currency: string;
    status: string;
  };
}

export const completePayment = async (
  paymentId: string,
  artistId: string,
): Promise<CompletePaymentResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the payment and verify its owner.
    const paymentResult = await client.query(
      `
        SELECT
          id,
          order_id,
          custom_order_id,
          amount,
          currency,
          status
        FROM payments
        WHERE id = $1
          AND artist_id = $2
        FOR UPDATE
      `,
      [paymentId, artistId],
    );

    if (paymentResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Payment not found.",
      };
    }

    const payment = paymentResult.rows[0];

    if (payment.status !== "pending") {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Payment is not pending.",
      };
    }

    // Handle custom order payment.
    if (payment.custom_order_id) {
      const customOrderResult = await client.query(
        `
          SELECT
            id,
            status,
            payment_status
          FROM custom_orders
          WHERE id = $1
            AND artist_id = $2
          FOR UPDATE
        `,
        [payment.custom_order_id, artistId],
      );

      if (
        customOrderResult.rows.length === 0 ||
        customOrderResult.rows[0].status !== "awaiting_payment" ||
        customOrderResult.rows[0].payment_status !== "pending"
      ) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Custom order is not available for payment.",
        };
      }

      const updatedPaymentResult = await client.query(
        `
          UPDATE payments
          SET
            status = 'successful',
            paid_at = NOW(),
            updated_at = NOW()
          WHERE id = $1
          RETURNING
            id,
            order_id,
            custom_order_id,
            amount,
            currency,
            status
        `,
        [paymentId],
      );

      await client.query(
        `
          UPDATE custom_orders
          SET
            status = 'in_progress',
            payment_status = 'successful',
            updated_at = NOW()
          WHERE id = $1
        `,
        [payment.custom_order_id],
      );

      await client.query("COMMIT");

      return {
        success: true,
        message: "Custom order payment completed successfully.",
        payment: updatedPaymentResult.rows[0],
      };
    }

    // Handle regular beat order payment.
    if (!payment.order_id) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Invalid payment reference.",
      };
    }

    // Lock the regular order.
    const orderResult = await client.query(
      `
        SELECT id, status
        FROM orders
        WHERE id = $1
          AND artist_id = $2
        FOR UPDATE
      `,
      [payment.order_id, artistId],
    );

    if (
      orderResult.rows.length === 0 ||
      orderResult.rows[0].status !== "pending"
    ) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Order is not available for payment.",
      };
    }

    // Lock order items, licenses, and beats.
    const orderItemsResult = await client.query(
      `
        SELECT
          oi.id AS order_item_id,
          oi.beat_id,
          oi.beat_license_id,
          oi.original_audio_storage_key,
          bl.is_exclusive,
          bl.is_available,
          bl.max_sales,
          bl.sold_count,
          b.status AS beat_status,
          b.is_exclusively_sold
        FROM order_items oi
        JOIN beat_licenses bl
          ON bl.id = oi.beat_license_id
          AND bl.beat_id = oi.beat_id
        JOIN beats b
          ON b.id = oi.beat_id
        WHERE oi.order_id = $1
        ORDER BY oi.beat_id
        FOR UPDATE OF b, bl
      `,
      [payment.order_id],
    );

    if (orderItemsResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Order has no items.",
      };
    }

    // Verify that all order items still exist.
    const itemCountResult = await client.query(
      `
        SELECT COUNT(*)::int AS count
        FROM order_items
        WHERE order_id = $1
      `,
      [payment.order_id],
    );

    if (orderItemsResult.rows.length !== itemCountResult.rows[0].count) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Some order items are no longer available.",
      };
    }

    // Verify that every beat and license is still available and within sales limit.
    const hasUnavailableItem = orderItemsResult.rows.some(
      (item) =>
        item.beat_status !== "published" ||
        item.is_exclusively_sold ||
        !item.is_available ||
        (!item.is_exclusive &&
          item.max_sales !== null &&
          item.sold_count >= item.max_sales),
    );

    if (hasUnavailableItem) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message:
          "Some beats or licenses have reached their sales limit or are no longer available.",
      };
    }

    // Separate exclusive and basic items.
    const exclusiveBeatIds = orderItemsResult.rows
      .filter((item) => item.is_exclusive)
      .map((item) => item.beat_id);

    const basicLicenseIds = orderItemsResult.rows
      .filter((item) => !item.is_exclusive)
      .map((item) => item.beat_license_id);

    // Verify active reservations for exclusive licenses.
    if (exclusiveBeatIds.length > 0) {
      const reservationResult = await client.query(
        `
          SELECT beat_id
          FROM exclusive_beat_reservations
          WHERE order_id = $1
            AND beat_id = ANY($2::uuid[])
            AND expires_at > NOW()
          FOR UPDATE
        `,
        [payment.order_id, exclusiveBeatIds],
      );

      if (reservationResult.rows.length !== exclusiveBeatIds.length) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Exclusive reservation has expired.",
        };
      }

      // Immediately remove exclusively sold beats from the marketplace
      // and disable ALL licenses (Basic & Exclusive) for those beats.
      await client.query(
        `
          UPDATE beats
          SET
            status = 'sold_exclusive',
            is_exclusively_sold = TRUE,
            updated_at = NOW()
          WHERE id = ANY($1::uuid[])
        `,
        [exclusiveBeatIds],
      );

      await client.query(
        `
          UPDATE beat_licenses
          SET
            sold_count = sold_count + 1,
            is_available = FALSE,
            updated_at = NOW()
          WHERE beat_id = ANY($1::uuid[])
        `,
        [exclusiveBeatIds],
      );
    }

    // For Basic licenses: increment sold_count, disable Exclusive license once a Basic is sold,
    // and if Basic reaches max_sales, remove the entire beat from marketplace (just like Exclusive).
    if (basicLicenseIds.length > 0) {
      const updatedBasicResult = await client.query(
        `
          UPDATE beat_licenses
          SET
            sold_count = sold_count + 1,
            is_available = CASE
              WHEN max_sales IS NOT NULL AND (sold_count + 1) >= max_sales THEN FALSE
              ELSE is_available
            END,
            updated_at = NOW()
          WHERE id = ANY($1::uuid[])
          RETURNING beat_id, max_sales, sold_count
        `,
        [basicLicenseIds],
      );

      const basicSoldBeatIds = updatedBasicResult.rows.map(
        (row) => row.beat_id,
      );

      const soldOutBasicBeatIds = updatedBasicResult.rows
        .filter(
          (row) => row.max_sales !== null && row.sold_count >= row.max_sales,
        )
        .map((row) => row.beat_id);

      if (basicSoldBeatIds.length > 0) {
        await client.query(
          `
            UPDATE beat_licenses
            SET
              is_available = FALSE,
              updated_at = NOW()
            WHERE beat_id = ANY($1::uuid[])
              AND is_exclusive = TRUE
          `,
          [basicSoldBeatIds],
        );
      }

      if (soldOutBasicBeatIds.length > 0) {
        await client.query(
          `
            UPDATE beats
            SET
              status = 'sold_exclusive',
              is_exclusively_sold = TRUE,
              updated_at = NOW()
            WHERE id = ANY($1::uuid[])
          `,
          [soldOutBasicBeatIds],
        );

        await client.query(
          `
            UPDATE beat_licenses
            SET
              is_available = FALSE,
              updated_at = NOW()
            WHERE beat_id = ANY($1::uuid[])
          `,
          [soldOutBasicBeatIds],
        );
      }
    }

    // Mark the payment as successful.
    const updatedPaymentResult = await client.query(
      `
        UPDATE payments
        SET
          status = 'successful',
          paid_at = NOW(),
          updated_at = NOW()
        WHERE id = $1
        RETURNING
          id,
          order_id,
          custom_order_id,
          amount,
          currency,
          status
      `,
      [paymentId],
    );

    // Complete the regular order.
    await client.query(
      `
        UPDATE orders
        SET
          status = 'completed',
          updated_at = NOW()
        WHERE id = $1
      `,
      [payment.order_id],
    );

    // Create one download permission for each purchased item.
    for (const item of orderItemsResult.rows) {
      await client.query(
        `
          INSERT INTO download_permissions (
            order_item_id,
            artist_id
          )
          VALUES ($1, $2)
          ON CONFLICT (order_item_id) DO NOTHING
        `,
        [item.order_item_id, artistId],
      );
    }

    // Release exclusive reservations.
    await client.query(
      `
        DELETE FROM exclusive_beat_reservations
        WHERE order_id = $1
      `,
      [payment.order_id],
    );

    // Remove only purchased items from the cart.
    await client.query(
      `
        DELETE FROM cart_items ci
        USING carts c, order_items oi
        WHERE ci.cart_id = c.id
          AND c.artist_id = $1
          AND oi.order_id = $2
          AND ci.beat_id = oi.beat_id
          AND ci.beat_license_id = oi.beat_license_id
      `,
      [artistId, payment.order_id],
    );

    await client.query("COMMIT");

    return {
      success: true,
      message: "Payment completed successfully.",
      payment: updatedPaymentResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const failPayment = async (paymentId: string, artistId: string) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const paymentResult = await client.query(
      `
        SELECT
          id,
          order_id,
          custom_order_id,
          status
        FROM payments
        WHERE id = $1
          AND artist_id = $2
        FOR UPDATE
      `,
      [paymentId, artistId],
    );

    if (paymentResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Payment not found.",
      };
    }

    const payment = paymentResult.rows[0];

    if (payment.status !== "pending" && payment.status !== "processing") {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Payment cannot be marked as failed.",
      };
    }

    if (payment.custom_order_id) {
      const orderResult = await client.query(
        `
          SELECT id, status, payment_status
          FROM custom_orders
          WHERE id = $1
            AND artist_id = $2
          FOR UPDATE
        `,
        [payment.custom_order_id, artistId],
      );

      if (
        orderResult.rows.length === 0 ||
        orderResult.rows[0].status !== "awaiting_payment" ||
        orderResult.rows[0].payment_status !== "pending"
      ) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Custom order is not available.",
        };
      }

      await client.query(
        `
          UPDATE payments
          SET
            status = 'failed',
            updated_at = NOW()
          WHERE id = $1
        `,
        [paymentId],
      );

      await client.query(
        `
          UPDATE custom_orders
          SET
            payment_status = 'failed',
            updated_at = NOW()
          WHERE id = $1
        `,
        [payment.custom_order_id],
      );
    } else if (payment.order_id) {
      const orderResult = await client.query(
        `
          SELECT id, status
          FROM orders
          WHERE id = $1
            AND artist_id = $2
          FOR UPDATE
        `,
        [payment.order_id, artistId],
      );

      if (
        orderResult.rows.length === 0 ||
        orderResult.rows[0].status !== "pending"
      ) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Order is not available.",
        };
      }

      const orderItemsResult = await client.query(
        `
          SELECT COUNT(*)::int AS count
          FROM order_items
          WHERE order_id = $1
        `,
        [payment.order_id],
      );

      if (orderItemsResult.rows[0].count === 0) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Order has no items.",
        };
      }

      await client.query(
        `
          UPDATE payments
          SET
            status = 'failed',
            updated_at = NOW()
          WHERE id = $1
        `,
        [paymentId],
      );

      await client.query(
        `
          UPDATE orders
          SET
            status = 'cancelled',
            updated_at = NOW()
          WHERE id = $1
        `,
        [payment.order_id],
      );

      await client.query(
        `
          DELETE FROM exclusive_beat_reservations
          WHERE order_id = $1
        `,
        [payment.order_id],
      );
    } else {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Invalid payment reference.",
      };
    }

    await client.query("COMMIT");

    return {
      success: true,
      message: "Payment marked as failed successfully.",
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};