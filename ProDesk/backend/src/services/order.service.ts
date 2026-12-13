import { pool } from "../config/database.js";

const EXCLUSIVE_RESERVATION_MINUTES = 15;

interface CreateOrderResult {
  success: boolean;
  message: string;
  order?: {
    id: string;
    total_amount: string;
    currency: string;
    status: string;
  };
  payment?: {
    id: string;
    order_id: string;
    amount: string;
    currency: string;
    status: string;
  };
}

export const createOrder = async (
  artistId: string,
): Promise<CreateOrderResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the artist's cart.
    const cartResult = await client.query(
      `
        SELECT id
        FROM carts
        WHERE artist_id = $1
        FOR UPDATE
      `,
      [artistId],
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Cart not found.",
      };
    }

    const cartId = cartResult.rows[0].id;

    // 2. Check cart items count.
    const cartItemsCountResult = await client.query(
      `
        SELECT COUNT(*)::int AS total
        FROM cart_items
        WHERE cart_id = $1
      `,
      [cartId],
    );

    const cartItemsCount = cartItemsCountResult.rows[0].total;

    if (cartItemsCount === 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Your cart is empty.",
      };
    }

    // 3. Lock and validate cart items, beats and licenses.
    const cartItemsResult = await client.query(
      `
        SELECT
          ci.id AS cart_item_id,
          b.id AS beat_id,
          b.producer_id,
          b.title AS beat_title,
          b.original_audio_storage_key,
          b.status AS beat_status,
          b.is_exclusively_sold,

          COALESCE(
            NULLIF(pp.producer_name, ''),
            u.full_name
          ) AS producer_name,

          bl.id AS beat_license_id,
          bl.price,
          bl.max_sales,
          bl.sold_count,
          bl.is_exclusive,
          bl.is_available,

          l.name AS license_name

        FROM cart_items ci

        JOIN beats b
          ON b.id = ci.beat_id

        JOIN beat_licenses bl
          ON bl.id = ci.beat_license_id
          AND bl.beat_id = b.id

        JOIN licenses l
          ON l.id = bl.license_id

        JOIN users u
          ON u.id = b.producer_id
          AND u.status = 'active'

        LEFT JOIN producer_profiles pp
          ON pp.user_id = b.producer_id

        WHERE ci.cart_id = $1

        ORDER BY ci.added_at

        FOR UPDATE OF ci, b, bl
      `,
      [cartId],
    );

    if (cartItemsResult.rows.length !== cartItemsCount) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message: "Some cart items are no longer available.",
      };
    }

    // 4. Validate beat and license availability (including max_sales limit).
    const unavailableItem = cartItemsResult.rows.find(
      (item) =>
        item.beat_status !== "published" ||
        item.is_exclusively_sold ||
        !item.is_available ||
        (item.max_sales !== null && item.sold_count >= item.max_sales),
    );

    if (unavailableItem) {
      await client.query("ROLLBACK");

      return {
        success: false,
        message:
          "One or more beats or licenses have reached their sales limit or are no longer available.",
      };
    }

    // 5. Get only beats with exclusive licenses.
    const exclusiveBeatIds = cartItemsResult.rows
      .filter((item) => item.is_exclusive)
      .map((item) => item.beat_id);

    // 6. Remove expired exclusive reservations.
    if (exclusiveBeatIds.length > 0) {
      await client.query(
        `
          DELETE FROM exclusive_beat_reservations
          WHERE beat_id = ANY($1::uuid[])
            AND expires_at <= NOW()
        `,
        [exclusiveBeatIds],
      );

      // 7. Check active reservations only for exclusive licenses.
      const reservationsResult = await client.query(
        `
          SELECT beat_id
          FROM exclusive_beat_reservations
          WHERE beat_id = ANY($1::uuid[])
            AND expires_at > NOW()
        `,
        [exclusiveBeatIds],
      );

      if (reservationsResult.rows.length > 0) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "One or more exclusive licenses are currently reserved.",
        };
      }
    }

    // 8. Calculate total using database prices.
    const totalAmountResult = await client.query(
      `
        SELECT COALESCE(SUM(bl.price), 0)::text AS total_amount
        FROM cart_items ci
        JOIN beat_licenses bl
          ON bl.id = ci.beat_license_id
          AND bl.beat_id = ci.beat_id
        WHERE ci.cart_id = $1
      `,
      [cartId],
    );

    const totalAmount = totalAmountResult.rows[0].total_amount;

    // 9. Create order.
    const orderResult = await client.query(
      `
        INSERT INTO orders (
          artist_id,
          total_amount,
          currency
        )
        VALUES ($1, $2, $3)
        RETURNING id, total_amount, currency, status
      `,
      [artistId, totalAmount, "IRT"],
    );

    const order = orderResult.rows[0];

    // 10. Reserve exclusive licenses for 15 minutes.
    if (exclusiveBeatIds.length > 0) {
      const reservationResult = await client.query(
        `
          INSERT INTO exclusive_beat_reservations (
            beat_id,
            order_id,
            expires_at
          )
          SELECT
            beat_id,
            $2,
            NOW() + ($3 * INTERVAL '1 minute')
          FROM UNNEST($1::uuid[]) AS beat_id
          ON CONFLICT (beat_id) DO NOTHING
        `,
        [exclusiveBeatIds, order.id, EXCLUSIVE_RESERVATION_MINUTES],
      );

      if (reservationResult.rowCount !== exclusiveBeatIds.length) {
        await client.query("ROLLBACK");

        return {
          success: false,
          message: "Unable to reserve one or more exclusive licenses.",
        };
      }
    }

    // 11. Create order items.
    for (const item of cartItemsResult.rows) {
      await client.query(
        `
          INSERT INTO order_items (
            order_id,
            beat_id,
            producer_id,
            beat_license_id,
            beat_title,
            producer_name,
            license_name,
            original_audio_storage_key,
            unit_price
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `,
        [
          order.id,
          item.beat_id,
          item.producer_id,
          item.beat_license_id,
          item.beat_title,
          item.producer_name,
          item.license_name,
          item.original_audio_storage_key,
          item.price,
        ],
      );
    }

    // 12. Create pending payment.
    const paymentResult = await client.query(
      `
        INSERT INTO payments (
          order_id,
          artist_id,
          amount,
          currency,
          status
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, order_id, amount, currency, status
      `,
      [order.id, artistId, totalAmount, "IRT", "pending"],
    );

    await client.query("COMMIT");

    return {
      success: true,
      message: "Order created successfully.",
      order: {
        id: order.id,
        total_amount: order.total_amount,
        currency: order.currency,
        status: order.status,
      },
      payment: {
        id: paymentResult.rows[0].id,
        order_id: paymentResult.rows[0].order_id,
        amount: paymentResult.rows[0].amount,
        currency: paymentResult.rows[0].currency,
        status: paymentResult.rows[0].status,
      },
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};