
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL
        CHECK (role IN ('artist', 'producer', 'admin')),

    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

SELECT id, full_name, email, role, status, created_at
FROM users
ORDER BY created_at DESC;


CREATE TABLE artist_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    artist_name VARCHAR(100),

    avatar_url TEXT,

    bio TEXT,

    social_links JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE producer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    producer_name VARCHAR(100),

    avatar_url TEXT,

    bio TEXT,

    social_links JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


SELECT
    u.id,
    u.full_name,
    u.email,
    u.role,
    ap.id AS profile_id,
    ap.artist_name
FROM users u
JOIN artist_profiles ap ON ap.user_id = u.id
WHERE u.email = 'mamad@gmail.com';

SELECT
    u.id,
    u.full_name,
    u.email,
    u.role,
    pp.id AS profile_id,
    pp.producer_name
FROM users u
JOIN producer_profiles pp ON pp.user_id = u.id
WHERE u.email = 'mahdi@gmail.com';


SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;


SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    'users',
    'artist_profiles',
    'producer_profiles'
  )
ORDER BY table_name, ordinal_position;




SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column
FROM information_schema.table_constraints AS tc
LEFT JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.constraint_schema = kcu.constraint_schema
LEFT JOIN information_schema.constraint_column_usage AS ccu
    ON tc.constraint_name = ccu.constraint_name
    AND tc.constraint_schema = ccu.constraint_schema
WHERE tc.table_schema = 'public'
  AND tc.table_name IN (
      'users',
      'artist_profiles',
      'producer_profiles'
  )
ORDER BY tc.table_name, tc.constraint_type;




CREATE TABLE genres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE subgenres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    genre_id UUID NOT NULL REFERENCES genres(id),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (genre_id, name)
);


CREATE TABLE moods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);




CREATE TABLE licenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'licenses';


  
CREATE TABLE beats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    producer_id UUID NOT NULL
        REFERENCES users(id),

    title VARCHAR(200) NOT NULL,
    description TEXT,

    genre_id UUID NOT NULL
        REFERENCES genres(id),

    subgenre_id UUID
        REFERENCES subgenres(id),

    bpm SMALLINT NOT NULL
        CHECK (bpm BETWEEN 1 AND 300),

    musical_key VARCHAR(20),

    cover_image_url TEXT,
    preview_audio_url TEXT NOT NULL,
    original_audio_url TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'removed')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'beats'
ORDER BY ordinal_position;



CREATE TABLE beat_licenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    beat_id UUID NOT NULL
        REFERENCES beats(id) ON DELETE CASCADE,

    license_id UUID NOT NULL
        REFERENCES licenses(id),

    price NUMERIC(12, 2) NOT NULL
        CHECK (price >= 0),

    usage_limit INTEGER,
    distribution_limit INTEGER,

    allows_commercial_use BOOLEAN NOT NULL DEFAULT FALSE,
    allows_content_id BOOLEAN NOT NULL DEFAULT FALSE,
    is_exclusive BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (beat_id, license_id)
);


CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    artist_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    cart_id UUID NOT NULL
        REFERENCES carts(id) ON DELETE CASCADE,

    beat_id UUID NOT NULL
        REFERENCES beats(id),

    beat_license_id UUID NOT NULL
        REFERENCES beat_licenses(id),

    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (cart_id, beat_id)
);



CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    artist_id UUID NOT NULL
        REFERENCES users(id),

    total_amount NUMERIC(12, 2) NOT NULL
        CHECK (total_amount >= 0),

    currency VARCHAR(3) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'completed',
            'cancelled',
            'refunded'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id UUID NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,

    beat_id UUID
        REFERENCES beats(id) ON DELETE SET NULL,

    producer_id UUID
        REFERENCES users(id) ON DELETE SET NULL,

    beat_license_id UUID
        REFERENCES beat_licenses(id) ON DELETE SET NULL,

    beat_title VARCHAR(200) NOT NULL,
    producer_name VARCHAR(150) NOT NULL,
    license_name VARCHAR(100) NOT NULL,

    original_audio_url TEXT NOT NULL,

    unit_price NUMERIC(12, 2) NOT NULL
        CHECK (unit_price >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);





CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id UUID NOT NULL
        REFERENCES orders(id),

    artist_id UUID NOT NULL
        REFERENCES users(id),

    amount NUMERIC(12, 2) NOT NULL
        CHECK (amount >= 0),

    currency VARCHAR(3) NOT NULL,

    payment_method VARCHAR(50),

    transaction_id VARCHAR(255),

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'processing',
            'successful',
            'failed',
            'refunded'
        )),

    gateway_response JSONB,

    paid_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);





CREATE TABLE download_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_item_id UUID NOT NULL UNIQUE
        REFERENCES order_items(id) ON DELETE RESTRICT,

    artist_id UUID NOT NULL
        REFERENCES users(id),

    download_count INTEGER NOT NULL DEFAULT 0
        CHECK (download_count >= 0),

    max_downloads INTEGER
        CHECK (max_downloads IS NULL OR max_downloads > 0),

    expires_at TIMESTAMPTZ,

    revoked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



CREATE TABLE custom_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    artist_id UUID NOT NULL
        REFERENCES users(id),

    producer_id UUID NOT NULL
        REFERENCES users(id),

    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,

    genre_id UUID
        REFERENCES genres(id),

    reference_audio_url TEXT,

    proposed_price NUMERIC(12, 2)
        CHECK (proposed_price IS NULL OR proposed_price >= 0),

    delivery_days INTEGER
        CHECK (delivery_days IS NULL OR delivery_days > 0),

    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'proposed',
            'accepted',
            'rejected',
            'awaiting_payment',
            'in_progress',
            'delivered',
            'completed',
            'cancelled'
        )),

    payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid'
        CHECK (payment_status IN (
            'unpaid',
            'pending',
            'successful',
            'failed',
            'refunded'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE payments
    ALTER COLUMN order_id DROP NOT NULL;

ALTER TABLE payments
    ADD COLUMN custom_order_id UUID
    REFERENCES custom_orders(id);

ALTER TABLE payments
    ADD CONSTRAINT payments_order_reference_check
    CHECK (
        (order_id IS NOT NULL AND custom_order_id IS NULL)
        OR
        (order_id IS NULL AND custom_order_id IS NOT NULL)
    );




CREATE TABLE custom_order_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    custom_order_id UUID NOT NULL
        REFERENCES custom_orders(id),

    producer_id UUID NOT NULL
        REFERENCES users(id),

    file_storage_key TEXT NOT NULL,

    delivery_message TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);




CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    artist_id UUID NOT NULL
        REFERENCES users(id),

    producer_id UUID NOT NULL
        REFERENCES users(id),

    rating SMALLINT NOT NULL
        CHECK (rating BETWEEN 1 AND 5),

    comment TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'published'
        CHECK (status IN ('published', 'hidden', 'removed')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (artist_id <> producer_id)
);



CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    reporter_id UUID NOT NULL
        REFERENCES users(id),

    target_type VARCHAR(20) NOT NULL
        CHECK (target_type IN ('beat', 'review', 'user')),

    target_id UUID NOT NULL,

    reason VARCHAR(100) NOT NULL,

    description TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'reviewed', 'dismissed', 'resolved')),

    reviewed_by UUID
        REFERENCES users(id),

    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE beat_moods (
    beat_id UUID NOT NULL
        REFERENCES beats(id) ON DELETE CASCADE,

    mood_id UUID NOT NULL
        REFERENCES moods(id) ON DELETE CASCADE,

    PRIMARY KEY (beat_id, mood_id)
);









-- Beats
CREATE INDEX idx_beats_producer_id
ON beats(producer_id);

CREATE INDEX idx_beats_genre_id
ON beats(genre_id);

CREATE INDEX idx_beats_subgenre_id
ON beats(subgenre_id);

CREATE INDEX idx_beats_status
ON beats(status);

CREATE INDEX idx_beats_created_at
ON beats(created_at DESC);


-- Beat Licenses
CREATE INDEX idx_beat_licenses_beat_id
ON beat_licenses(beat_id);


-- Cart Items
CREATE INDEX idx_cart_items_cart_id
ON cart_items(cart_id);


-- Orders
CREATE INDEX idx_orders_artist_id
ON orders(artist_id);

CREATE INDEX idx_orders_status
ON orders(status);


-- Order Items
CREATE INDEX idx_order_items_order_id
ON order_items(order_id);

CREATE INDEX idx_order_items_producer_id
ON order_items(producer_id);


-- Payments
CREATE INDEX idx_payments_artist_id
ON payments(artist_id);

CREATE INDEX idx_payments_status
ON payments(status);


-- Custom Orders
CREATE INDEX idx_custom_orders_artist_id
ON custom_orders(artist_id);

CREATE INDEX idx_custom_orders_producer_id
ON custom_orders(producer_id);

CREATE INDEX idx_custom_orders_status
ON custom_orders(status);


-- Reviews
CREATE INDEX idx_reviews_producer_id
ON reviews(producer_id);

CREATE INDEX idx_reviews_artist_id
ON reviews(artist_id);


-- Reports
CREATE INDEX idx_reports_status
ON reports(status);

CREATE INDEX idx_reports_target
ON reports(target_type, target_id);




SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;









SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS referenced_table,
    ccu.column_name AS referenced_column
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.constraint_schema = kcu.constraint_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.constraint_schema = tc.constraint_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;



ALTER TABLE beat_licenses
ADD CONSTRAINT check_usage_limit
CHECK (usage_limit IS NULL OR usage_limit > 0);

ALTER TABLE beat_licenses
ADD CONSTRAINT check_distribution_limit
CHECK (distribution_limit IS NULL OR distribution_limit > 0);


ALTER TABLE subgenres
ADD CONSTRAINT unique_subgenre_genre_pair
UNIQUE (id, genre_id);

ALTER TABLE beats
ADD CONSTRAINT fk_beats_subgenre_genre
FOREIGN KEY (subgenre_id, genre_id)
REFERENCES subgenres (id, genre_id);

ALTER TABLE beat_licenses
ADD CONSTRAINT unique_beat_license_pair
UNIQUE (id, beat_id);



ALTER TABLE cart_items
ADD CONSTRAINT fk_cart_items_beat_license
FOREIGN KEY (beat_license_id, beat_id)
REFERENCES beat_licenses (id, beat_id);


ALTER TABLE order_items
ADD CONSTRAINT fk_order_items_beat_license
FOREIGN KEY (beat_license_id, beat_id)
REFERENCES beat_licenses (id, beat_id);


CREATE UNIQUE INDEX idx_custom_order_one_successful_payment
ON payments(custom_order_id)
WHERE custom_order_id IS NOT NULL
AND status = 'successful';


ALTER TABLE order_items
RENAME COLUMN original_audio_url TO original_audio_storage_key;
ALTER TABLE beats
RENAME COLUMN original_audio_url TO original_audio_storage_key;




ALTER TABLE order_items
DROP CONSTRAINT order_items_order_id_fkey;

ALTER TABLE order_items
ADD CONSTRAINT fk_order_items_order
FOREIGN KEY (order_id)
REFERENCES orders(id)
ON DELETE RESTRICT;















ALTER TABLE beats
DROP CONSTRAINT beats_producer_id_fkey;

ALTER TABLE beats
ADD CONSTRAINT fk_beats_producer
FOREIGN KEY (producer_id)
REFERENCES users(id)
ON DELETE RESTRICT;



CREATE UNIQUE INDEX idx_order_one_successful_payment
ON payments(order_id)
WHERE order_id IS NOT NULL
AND status = 'successful';

ALTER TABLE download_permissions
ADD CONSTRAINT check_download_count_limit
CHECK (
    max_downloads IS NULL
    OR download_count <= max_downloads
);


ALTER TABLE reviews
ADD CONSTRAINT unique_artist_producer_review
UNIQUE (artist_id, producer_id);





SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type
FROM information_schema.table_constraints AS tc
WHERE tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_type;




SELECT
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

INSERT INTO genres (name, slug)
VALUES
    ('Hip Hop', 'hip-hop'),
    ('Trap', 'trap'),
    ('R&B', 'rnb'),
    ('Drill', 'drill'),
    ('Pop', 'pop'),
    ('Rock', 'rock'),
    ('Electronic', 'electronic'),
    ('Lo-fi', 'lo-fi'),
    ('Jazz', 'jazz'),
    ('Afrobeat', 'afrobeat'),
    ('Cinematic', 'cinematic'),
    ('Ambient', 'ambient')
ON CONFLICT (slug) DO NOTHING;


SELECT
    id,
    name,
    slug
FROM genres
ORDER BY name;








INSERT INTO subgenres (genre_id, name, slug)
VALUES
-- Hip Hop
('cd7dbe20-1b56-4f67-b935-8011d726aa70', 'Boom Bap', 'boom-bap'),
('cd7dbe20-1b56-4f67-b935-8011d726aa70', 'Conscious Hip Hop', 'conscious-hip-hop'),
('cd7dbe20-1b56-4f67-b935-8011d726aa70', 'West Coast', 'west-coast'),
('cd7dbe20-1b56-4f67-b935-8011d726aa70', 'East Coast', 'east-coast'),

-- Trap
('d92a94a9-ac80-43b1-97e0-9624516db215', 'Dark Trap', 'dark-trap'),
('d92a94a9-ac80-43b1-97e0-9624516db215', 'Melodic Trap', 'melodic-trap'),
('d92a94a9-ac80-43b1-97e0-9624516db215', 'Rage', 'rage'),
('d92a94a9-ac80-43b1-97e0-9624516db215', 'Hard Trap', 'hard-trap'),

-- R&B
('21ae12b3-8dbb-49d3-b06e-9ef0c3ca12e1', 'Contemporary R&B', 'contemporary-rnb'),
('21ae12b3-8dbb-49d3-b06e-9ef0c3ca12e1', 'Neo Soul', 'neo-soul'),
('21ae12b3-8dbb-49d3-b06e-9ef0c3ca12e1', 'Alternative R&B', 'alternative-rnb'),

-- Electronic
('8f4df083-94ee-455c-a404-e94a5c475d0e', 'House', 'house'),
('8f4df083-94ee-455c-a404-e94a5c475d0e', 'Techno', 'techno'),
('8f4df083-94ee-455c-a404-e94a5c475d0e', 'Trance', 'trance'),
('8f4df083-94ee-455c-a404-e94a5c475d0e', 'Dubstep', 'dubstep'),
('8f4df083-94ee-455c-a404-e94a5c475d0e', 'Drum and Bass', 'drum-and-bass'),

-- Rock
('22c88819-cebe-44e0-b1a5-0c4ee1abec8b', 'Alternative Rock', 'alternative-rock'),
('22c88819-cebe-44e0-b1a5-0c4ee1abec8b', 'Indie Rock', 'indie-rock'),
('22c88819-cebe-44e0-b1a5-0c4ee1abec8b', 'Hard Rock', 'hard-rock'),
('22c88819-cebe-44e0-b1a5-0c4ee1abec8b', 'Metal', 'metal'),

-- Jazz
('6f7c7ac5-dfab-47e1-8074-36ca6228b8d2', 'Smooth Jazz', 'smooth-jazz'),
('6f7c7ac5-dfab-47e1-8074-36ca6228b8d2', 'Bebop', 'bebop'),
('6f7c7ac5-dfab-47e1-8074-36ca6228b8d2', 'Fusion', 'fusion'),

-- Pop
('00f24327-624e-49c5-a009-195114db9734', 'Synth Pop', 'synth-pop'),
('00f24327-624e-49c5-a009-195114db9734', 'Dance Pop', 'dance-pop'),
('00f24327-624e-49c5-a009-195114db9734', 'Indie Pop', 'indie-pop'),

-- Drill
('47af0da4-adc2-4af2-8d2f-b1df8e6b3dd9', 'UK Drill', 'uk-drill'),
('47af0da4-adc2-4af2-8d2f-b1df8e6b3dd9', 'NY Drill', 'ny-drill'),
('47af0da4-adc2-4af2-8d2f-b1df8e6b3dd9', 'Sample Drill', 'sample-drill'),

-- Afrobeat
('77cabfb9-39c6-410e-bf20-5000bf868149', 'Afropop', 'afropop'),
('77cabfb9-39c6-410e-bf20-5000bf868149', 'Afrofusion', 'afrofusion'),
('77cabfb9-39c6-410e-bf20-5000bf868149', 'Amapiano', 'amapiano'),

-- Ambient
('f18a34d2-fcfa-46b6-9f6a-a61abc20e29b', 'Dark Ambient', 'dark-ambient'),
('f18a34d2-fcfa-46b6-9f6a-a61abc20e29b', 'Space Ambient', 'space-ambient'),
('f18a34d2-fcfa-46b6-9f6a-a61abc20e29b', 'Drone', 'drone'),

-- Cinematic
('742760a7-b75f-4b92-8ff9-1c177ce202ba', 'Epic', 'epic'),
('742760a7-b75f-4b92-8ff9-1c177ce202ba', 'Orchestral', 'orchestral'),
('742760a7-b75f-4b92-8ff9-1c177ce202ba', 'Trailer Music', 'trailer-music'),

-- Lo-fi
('0d893d38-1404-4136-8715-562a5c421815', 'Lo-fi Hip Hop', 'lo-fi-hip-hop'),
('0d893d38-1404-4136-8715-562a5c421815', 'Chillhop', 'chillhop'),
('0d893d38-1404-4136-8715-562a5c421815', 'Jazzhop', 'jazzhop');





SELECT
    g.name AS genre,
    s.name AS subgenre,
    s.slug
FROM subgenres s
JOIN genres g ON g.id = s.genre_id
ORDER BY g.name, s.name;










INSERT INTO moods (name, slug)
VALUES
('Dark', 'dark'),
('Happy', 'happy'),
('Sad', 'sad'),
('Emotional', 'emotional'),
('Romantic', 'romantic'),
('Aggressive', 'aggressive'),
('Energetic', 'energetic'),
('Chill', 'chill'),
('Relaxed', 'relaxed'),
('Motivational', 'motivational'),
('Inspirational', 'inspirational'),
('Dreamy', 'dreamy'),
('Mysterious', 'mysterious'),
('Atmospheric', 'atmospheric'),
('Melancholic', 'melancholic'),
('Epic', 'epic'),
('Peaceful', 'peaceful'),
('Tense', 'tense'),
('Nostalgic', 'nostalgic'),
('Uplifting', 'uplifting');






SELECT
    id,
    name,
    slug
FROM moods
ORDER BY name;




SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'licenses'
ORDER BY ordinal_position;








INSERT INTO licenses (name, description)
VALUES
(
    'Basic',
    'Non-exclusive license for limited commercial use with predefined usage and distribution limits.'
),
(
    'Premium',
    'Non-exclusive license for extended commercial use with higher usage and distribution limits.'
),
(
    'Unlimited',
    'Non-exclusive license for commercial use with no predefined usage or distribution limits.'
),
(
    'Exclusive',
    'Exclusive license granting the buyer exclusive usage rights under the agreed terms. The beat is no longer available for new purchases after a successful exclusive sale.'
);


SELECT
    id,
    name,
    description,
    created_at
FROM licenses
ORDER BY name;




SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;




SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS referenced_table,
    ccu.column_name AS referenced_column,
    rc.delete_rule
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.constraint_schema = kcu.constraint_schema
JOIN information_schema.constraint_column_usage ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.constraint_schema = tc.constraint_schema
JOIN information_schema.referential_constraints rc
    ON rc.constraint_name = tc.constraint_name
    AND rc.constraint_schema = tc.constraint_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.ordinal_position;



SELECT
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'order_items'::regclass
  AND contype = 'f'
ORDER BY conname;



SELECT
    table_name,
    ordinal_position,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default,
    is_identity
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    'users',
    'artist_profiles',
    'producer_profiles',
    'genres',
    'subgenres',
    'moods',
    'licenses',
    'beats',
    'beat_licenses',
    'carts',
    'cart_items',
    'orders',
    'order_items',
    'payments',
    'download_permissions',
    'custom_orders',
    'custom_order_deliveries',
    'reviews',
    'reports',
    'beat_moods'
  )
ORDER BY
    table_name,
    ordinal_position;











SELECT
    table_name,
    column_name,
    is_nullable,
    column_default,
    character_maximum_length,
    numeric_precision,
    numeric_scale
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    'users',
    'artist_profiles',
    'producer_profiles',
    'genres',
    'subgenres',
    'moods',
    'licenses',
    'beats',
    'beat_licenses',
    'carts',
    'cart_items',
    'orders',
    'order_items',
    'payments',
    'download_permissions',
    'custom_orders',
    'custom_order_deliveries',
    'reviews',
    'reports',
    'beat_moods'
  )
ORDER BY table_name, ordinal_position;




	SELECT
    tc.table_name,
    tc.constraint_name,
    cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc
    ON tc.constraint_name = cc.constraint_name
   AND tc.constraint_schema = cc.constraint_schema
WHERE tc.constraint_type = 'CHECK'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_name;



SELECT 'users' AS table_name,
       COUNT(*) FILTER (WHERE created_at IS NULL) AS null_created_at,
       COUNT(*) FILTER (WHERE updated_at IS NULL) AS null_updated_at
FROM users

UNION ALL

SELECT 'artist_profiles',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM artist_profiles

UNION ALL

SELECT 'producer_profiles',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM producer_profiles;









ALTER TABLE users
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE artist_profiles
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE producer_profiles
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at SET NOT NULL;







	SELECT 'beat_licenses' AS table_name,
       COUNT(*) FILTER (WHERE price <= 0) AS invalid_prices
FROM beat_licenses

UNION ALL

SELECT 'order_items',
       COUNT(*) FILTER (WHERE unit_price <= 0)
FROM order_items

UNION ALL

SELECT 'orders',
       COUNT(*) FILTER (WHERE total_amount <= 0)
FROM orders

UNION ALL

SELECT 'payments',
       COUNT(*) FILTER (WHERE amount <= 0)
FROM payments

UNION ALL

SELECT 'custom_orders',
       COUNT(*) FILTER (WHERE proposed_price IS NOT NULL AND proposed_price <= 0)
FROM custom_orders;






ALTER TABLE beat_licenses
ADD CONSTRAINT beat_licenses_price_positive
CHECK (price > 0);

ALTER TABLE order_items
ADD CONSTRAINT order_items_unit_price_positive
CHECK (unit_price > 0);

ALTER TABLE orders
ADD CONSTRAINT orders_total_amount_positive
CHECK (total_amount > 0);

ALTER TABLE payments
ADD CONSTRAINT payments_amount_positive
CHECK (amount > 0);

ALTER TABLE custom_orders
ADD CONSTRAINT custom_orders_proposed_price_positive
CHECK (proposed_price IS NULL OR proposed_price > 0);






SELECT 'genres' AS table_name,
       COUNT(*) FILTER (WHERE created_at IS NULL) AS null_created_at,
       NULL::bigint AS null_updated_at
FROM genres

UNION ALL

SELECT 'subgenres',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM subgenres

UNION ALL

SELECT 'moods',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM moods

UNION ALL

SELECT 'licenses',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM licenses

UNION ALL

SELECT 'beats',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM beats

UNION ALL

SELECT 'beat_licenses',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM beat_licenses;









ALTER TABLE genres
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE subgenres
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE moods
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE licenses
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE beats
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE beat_licenses
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;






SELECT 'carts' AS table_name,
       COUNT(*) FILTER (WHERE created_at IS NULL) AS null_created_at,
       COUNT(*) FILTER (WHERE updated_at IS NULL) AS null_updated_at
FROM carts

UNION ALL

SELECT 'orders',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM orders

UNION ALL

SELECT 'payments',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM payments

UNION ALL

SELECT 'custom_orders',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM custom_orders

UNION ALL

SELECT 'reviews',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM reviews;








ALTER TABLE carts
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE orders
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE payments
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE custom_orders
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE reviews
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;








SELECT 'cart_items' AS table_name,
       COUNT(*) FILTER (WHERE added_at IS NULL) AS null_timestamp
FROM cart_items

UNION ALL

SELECT 'custom_order_deliveries',
       COUNT(*) FILTER (WHERE created_at IS NULL)
FROM custom_order_deliveries

UNION ALL

SELECT 'download_permissions',
       COUNT(*) FILTER (WHERE created_at IS NULL)
FROM download_permissions

UNION ALL

SELECT 'order_items',
       COUNT(*) FILTER (WHERE created_at IS NULL)
FROM order_items

UNION ALL

SELECT 'reports',
       COUNT(*) FILTER (WHERE created_at IS NULL)
FROM reports;








ALTER TABLE cart_items
ALTER COLUMN added_at SET NOT NULL;

ALTER TABLE custom_order_deliveries
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE download_permissions
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE order_items
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE reports
ALTER COLUMN created_at SET NOT NULL;







SELECT 'artist_profiles' AS table_name,
       COUNT(*) FILTER (WHERE created_at IS NULL) AS null_created_at,
       COUNT(*) FILTER (WHERE updated_at IS NULL) AS null_updated_at
FROM artist_profiles

UNION ALL

SELECT 'producer_profiles',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       COUNT(*) FILTER (WHERE updated_at IS NULL)
FROM producer_profiles

UNION ALL

SELECT 'genres',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM genres

UNION ALL

SELECT 'subgenres',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM subgenres

UNION ALL

SELECT 'moods',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM moods

UNION ALL

SELECT 'licenses',
       COUNT(*) FILTER (WHERE created_at IS NULL),
       NULL::bigint
FROM licenses;







SELECT
    table_name,
    column_name,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
      'users',
      'artist_profiles',
      'producer_profiles',
      'genres',
      'subgenres',
      'moods',
      'licenses',
      'beats',
      'beat_licenses',
      'carts',
      'cart_items',
      'orders',
      'order_items',
      'payments',
      'custom_orders',
      'custom_order_deliveries',
      'download_permissions',
      'reviews',
      'reports'
  )
  AND column_name IN (
      'created_at',
      'updated_at',
      'added_at'
  )
ORDER BY table_name, column_name;


ALTER TABLE users
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;








SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.constraint_schema = kcu.constraint_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.constraint_schema = tc.constraint_schema
JOIN information_schema.referential_constraints AS rc
    ON rc.constraint_name = tc.constraint_name
    AND rc.constraint_schema = tc.constraint_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_name, kcu.ordinal_position;










SELECT
    conrelid::regclass AS table_name,
    conname AS constraint_name,
    confrelid::regclass AS referenced_table,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE contype = 'f'
  AND connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass::text, conname;











SELECT
    conrelid::regclass AS table_name,
    conname AS constraint_name,
    contype AS constraint_type,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass::text, contype, conname;






ALTER TABLE beat_licenses
DROP CONSTRAINT beat_licenses_price_check;

ALTER TABLE order_items
DROP CONSTRAINT order_items_unit_price_check;

ALTER TABLE orders
DROP CONSTRAINT orders_total_amount_check;

ALTER TABLE payments
DROP CONSTRAINT payments_amount_check;

ALTER TABLE custom_orders
DROP CONSTRAINT custom_orders_proposed_price_check;



SELECT
    conrelid::regclass AS table_name,
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conname IN (
    'beat_licenses_price_positive',
    'order_items_unit_price_positive',
    'orders_total_amount_positive',
    'payments_amount_positive',
    'custom_orders_proposed_price_positive'
)
ORDER BY table_name;




SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
      'genres',
      'subgenres',
      'moods',
      'licenses'
  )
ORDER BY table_name, ordinal_position;







SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'beats'
ORDER BY ordinal_position;




SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name IN ('beat_licenses', 'beat_moods')
ORDER BY table_name, ordinal_position;



SELECT id, name
FROM genres
WHERE name = 'Trap';

SELECT
    s.id,
    s.name,
    g.name AS genre_name
FROM subgenres s
JOIN genres g ON g.id = s.genre_id
WHERE g.name = 'Trap';



SELECT
    l.name AS license_name,
    bl.price,
    bl.usage_limit,
    bl.distribution_limit,
    bl.allows_commercial_use,
    bl.allows_content_id,
    bl.is_exclusive
FROM beat_licenses bl
JOIN licenses l ON l.id = bl.license_id
WHERE bl.beat_id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f';


UPDATE beats
SET status = 'published'
WHERE id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f';


SELECT
    u.id,
    u.full_name,
    pp.producer_name
FROM users u
LEFT JOIN producer_profiles pp
    ON pp.user_id = u.id
WHERE u.id = 'a4dd8030-a8c9-4607-a599-cee8b93ff1c1';

ALTER TABLE beat_licenses
ADD COLUMN is_available BOOLEAN NOT NULL DEFAULT TRUE;


SELECT id, name
FROM licenses
ORDER BY name;


SELECT
    bl.id,
    l.name AS license_name,
    bl.price,
    bl.is_available
FROM beat_licenses bl
JOIN licenses l ON l.id = bl.license_id
WHERE bl.beat_id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f'
ORDER BY l.name;



SELECT
    bl.id,
    l.name AS license_name,
    COUNT(oi.id) AS purchase_count
FROM beat_licenses bl
JOIN licenses l ON l.id = bl.license_id
LEFT JOIN order_items oi ON oi.beat_license_id = bl.id
WHERE bl.beat_id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f'
GROUP BY bl.id, l.name;




SELECT
    b.id,
    b.title,
    bl.id AS beat_license_id,
    l.name AS license_name,
    bl.is_exclusive,
    bl.is_available,
    EXISTS (
        SELECT 1
        FROM order_items oi
        WHERE oi.beat_license_id = bl.id
    ) AS has_purchases
FROM beats b
JOIN beat_licenses bl ON bl.beat_id = b.id
JOIN licenses l ON l.id = bl.license_id
ORDER BY b.created_at DESC;



SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'beats'
ORDER BY ordinal_position;



ALTER TABLE beats
ADD COLUMN is_exclusively_sold BOOLEAN NOT NULL DEFAULT FALSE;



SELECT
    id,
    title,
    is_exclusively_sold
FROM beats;


SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name IN (
    'orders',
    'order_items',
    'payments',
    'cart_items'
)
ORDER BY table_name, ordinal_position;








SELECT
    conrelid::regclass AS table_name,
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid IN (
    'orders'::regclass,
    'payments'::regclass
)
ORDER BY table_name, conname;






SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'payments'
ORDER BY indexname;





SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'carts'
ORDER BY ordinal_position;





CREATE TABLE exclusive_beat_reservations (
    beat_id UUID PRIMARY KEY
        REFERENCES beats(id) ON DELETE CASCADE,

    order_id UUID NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,

    expires_at TIMESTAMPTZ NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_exclusive_reservation_per_order
        UNIQUE (order_id, beat_id)
);

CREATE INDEX idx_exclusive_reservations_expires_at
ON exclusive_beat_reservations(expires_at);



SELECT *
FROM carts
WHERE artist_id = '881d5557-e2cd-499b-85c4-bf984a49e597';

SELECT
  bl.id,
  l.name,
  bl.price,
  bl.is_available
FROM beat_licenses bl
JOIN licenses l ON l.id = bl.license_id
WHERE bl.beat_id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f';


SELECT
    id,
    order_id,
    artist_id,
    amount,
    currency,
    status,
    created_at
FROM payments
WHERE order_id = '0e3f82a7-0901-4634-a0a4-6750b2f891b8';



SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'download_permissions'
ORDER BY ordinal_position;



SELECT
    conname,
    pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'download_permissions'::regclass;






SELECT
    p.id AS payment_id,
    p.order_id,
    p.amount,
    p.currency,
    p.status AS payment_status,
    o.status AS order_status
FROM payments p
JOIN orders o ON o.id = p.order_id
WHERE p.id = '16359ef1-7b5f-4888-8f0f-ba129c790717';









SELECT
    o.id AS order_id,
    o.status AS order_status,
    p.status AS payment_status,
    dp.id AS download_permission_id,
    dp.artist_id,
    dp.download_count,
    dp.max_downloads,
    dp.expires_at,
    dp.revoked_at
FROM orders o
JOIN payments p ON p.order_id = o.id
LEFT JOIN order_items oi ON oi.order_id = o.id
LEFT JOIN download_permissions dp ON dp.order_item_id = oi.id
WHERE o.id = '0e3f82a7-0901-4634-a0a4-6750b2f891b8';



SELECT
    id,
    title,
    status,
    is_exclusively_sold
FROM beats
WHERE id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f';




SELECT *
FROM exclusive_beat_reservations
WHERE beat_id = 'ca5465f7-9ba6-4b38-aa4a-fbb0de9bf16f';





SELECT
    dp.id,
    dp.order_item_id,
    dp.artist_id,
    dp.download_count,
    dp.max_downloads,
    dp.expires_at,
    dp.revoked_at,
    oi.beat_id,
    oi.beat_title,
    oi.original_audio_storage_key
FROM download_permissions dp
JOIN order_items oi ON oi.id = dp.order_item_id
WHERE dp.order_item_id IN (
    SELECT id
    FROM order_items
    WHERE order_id = '0e3f82a7-0901-4634-a0a4-6750b2f891b8'
);




SELECT
    id,
    full_name,
    email,
    role,
    status
FROM users
WHERE id = '881d5557-e2cd-499b-85c4-bf984a49e597';



SELECT
    id,
    order_item_id,
    download_count,
    max_downloads,
    revoked_at
FROM download_permissions
WHERE order_item_id = 'c3645003-f24a-4775-baa1-eb0496871438';


UPDATE download_permissions
SET download_count = 0
WHERE order_item_id = 'c3645003-f24a-4775-baa1-eb0496871438';





SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;


SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('custom_orders', 'custom_order_deliveries')
ORDER BY table_name, ordinal_position;






SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc
    ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name IN (
      'custom_orders',
      'custom_order_deliveries'
  )
ORDER BY tc.table_name, tc.constraint_type;



SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'payments'
ORDER BY ordinal_position;




SELECT
    tc.constraint_name,
    tc.constraint_type,
    cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc
    ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name = 'payments'
ORDER BY tc.constraint_type, tc.constraint_name;



SELECT
    id,
    full_name,
    email,
    role,
    status
FROM users
WHERE role = 'producer'
  AND status = 'active';

  SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'payments'
ORDER BY indexname;












SELECT
    custom_order_id,
    COUNT(*) AS payment_count,
    COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
    COUNT(*) FILTER (WHERE status = 'successful') AS successful_count
FROM payments
WHERE custom_order_id IS NOT NULL
GROUP BY custom_order_id
ORDER BY payment_count DESC;

CREATE UNIQUE INDEX idx_custom_order_one_active_payment
ON payments (custom_order_id)
WHERE custom_order_id IS NOT NULL
AND status IN ('pending', 'processing', 'successful');













SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'payments'
ORDER BY indexname;







SELECT
    order_id,
    COUNT(*) AS payment_count,
    COUNT(*) FILTER (
        WHERE status IN ('pending', 'processing')
    ) AS active_count,
    COUNT(*) FILTER (
        WHERE status = 'successful'
    ) AS successful_count
FROM payments
WHERE order_id IS NOT NULL
  AND status IN ('pending', 'processing', 'successful')
GROUP BY order_id
HAVING COUNT(*) > 1
ORDER BY payment_count DESC;





CREATE UNIQUE INDEX idx_order_one_active_payment
ON payments (order_id)
WHERE order_id IS NOT NULL
AND status IN ('pending', 'processing', 'successful');



SELECT
    conname,
    pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'payments'::regclass
  AND contype = 'c';



  SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;


SELECT
  column_name,
  data_type
FROM information_schema.columns
WHERE table_name = 'reviews'
ORDER BY ordinal_position;







SELECT
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    'producer_profiles',
    'beats',
    'order_items',
    'orders',
    'payments',
    'custom_orders',
    'reviews'
  )
ORDER BY table_name, ordinal_position;



SELECT 'beats' AS table_name, status, COUNT(*) AS total
FROM beats
GROUP BY status

UNION ALL

SELECT 'orders', status, COUNT(*)
FROM orders
GROUP BY status

UNION ALL

SELECT 'payments', status, COUNT(*)
FROM payments
GROUP BY status

UNION ALL

SELECT 'custom_orders', status, COUNT(*)
FROM custom_orders
GROUP BY status

UNION ALL

SELECT 'reviews', status, COUNT(*)
FROM reviews
GROUP BY status

ORDER BY table_name, status;








SELECT
    c.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable,
    tc.constraint_type,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column
FROM information_schema.columns c
LEFT JOIN information_schema.key_column_usage kcu
    ON c.table_schema = kcu.table_schema
    AND c.table_name = kcu.table_name
    AND c.column_name = kcu.column_name
LEFT JOIN information_schema.table_constraints tc
    ON kcu.constraint_name = tc.constraint_name
    AND kcu.table_schema = tc.constraint_schema
LEFT JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_name = ccu.constraint_name
    AND tc.constraint_schema = ccu.constraint_schema
WHERE c.table_schema = 'public'
ORDER BY c.table_name, c.ordinal_position;









SELECT
    tc.table_name AS table_name,
    kcu.column_name AS column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column,
    tc.constraint_name








	
SELECT
    tc.table_name AS table_name,
    kcu.column_name AS column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column,
    tc.constraint_name,
    kcu.ordinal_position
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_catalog = kcu.constraint_catalog
    AND tc.constraint_schema = kcu.constraint_schema
    AND tc.constraint_name = kcu.constraint_name
    AND tc.table_name = kcu.table_name
JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_catalog = ccu.constraint_catalog
    AND tc.constraint_schema = ccu.constraint_schema
    AND tc.constraint_name = ccu.constraint_name
    AND ccu.ordinal_position = kcu.position_in_unique_constraint
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_name, kcu.ordinal_position;

FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_catalog = kcu.constraint_catalog
    AND tc.constraint_schema = kcu.constraint_schema
    AND tc.constraint_name = kcu.constraint_name
    AND tc.table_name = kcu.table_name
JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_catalog = ccu.constraint_catalog
    AND tc.constraint_schema = ccu.constraint_schema
    AND tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;


SELECT
    con.conname AS constraint_name,
    rel.relname AS table_name,
    pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class rel
    ON rel.oid = con.conrelid
JOIN pg_namespace n
    ON n.oid = rel.relnamespace
WHERE con.contype = 'f'
  AND n.nspname = 'public'
ORDER BY rel.relname, con.conname;









SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('reviews', 'reports')
ORDER BY table_name, ordinal_position;











SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;







SELECT
    tc.table_name,
    tc.constraint_type,
    kcu.column_name,
    tc.constraint_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
WHERE tc.table_schema = 'public'
  AND tc.constraint_type IN ('PRIMARY KEY', 'UNIQUE')
ORDER BY tc.table_name, tc.constraint_type;







SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;









SELECT
    con.conname AS constraint_name,
    rel.relname AS table_name,
    pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class rel
    ON rel.oid = con.conrelid
JOIN pg_namespace n
    ON n.oid = rel.relnamespace
WHERE con.contype IN ('f', 'u', 'p', 'c')
  AND n.nspname = 'public'
  AND (
      rel.relname IN (
          'beats',
          'cart_items',
          'order_items',
          'beat_licenses',
          'subgenres',
          'reviews',
          'payments'
      )
  )
ORDER BY rel.relname, con.contype, con.conname;






SELECT
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;







SELECT
    event_object_table AS table_name,
    trigger_name,
    action_timing,
    event_manipulation,
    action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;



SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('producer_profiles', 'users')
ORDER BY table_name, ordinal_position;

SELECT * FROM genres;
SELECT * FROM licenses;






SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'reviews'
ORDER BY ordinal_position;









SELECT
    con.conname AS constraint_name,
    con.contype AS constraint_type,
    pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
WHERE rel.relname = 'reviews';





SELECT
    COUNT(*) AS total_reviews
FROM reviews;










-- حذف محدودیت یکتایی قبلی
ALTER TABLE reviews
DROP CONSTRAINT unique_artist_producer_review;

-- اضافه کردن ارتباط نظر با بیت
ALTER TABLE reviews
ADD COLUMN beat_id UUID NOT NULL REFERENCES beats(id) ON DELETE CASCADE;

-- ایجاد محدودیت یکتایی برای هر هنرمند و هر بیت
ALTER TABLE reviews
ADD CONSTRAINT unique_artist_beat_review
UNIQUE (artist_id, beat_id);









-- 1. بررسی ستون‌های جدول reviews
SELECT
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = current_schema()
  AND table_name = 'reviews'
ORDER BY ordinal_position;


-- 2. بررسی محدودیت‌ها و کلیدهای جدول reviews
SELECT
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'reviews'::regclass
ORDER BY conname;








SELECT
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = current_schema()
  AND table_name = 'reviews'
ORDER BY ordinal_position;





SELECT
    id,
    title,
    status,
    producer_id
FROM beats
WHERE status = 'published'
ORDER BY created_at DESC;










SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'beats'
ORDER BY ordinal_position;









SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'favorites';



  SELECT
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'favorites'
ORDER BY ordinal_position;






SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;





CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    beat_id UUID NOT NULL REFERENCES beats(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_beat_favorite
        UNIQUE (user_id, beat_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id
ON favorites(user_id);

CREATE INDEX IF NOT EXISTS idx_favorites_beat_id
ON favorites(beat_id);










SELECT
    f.user_id,
    f.beat_id,
    b.title,
    f.created_at
FROM favorites f
JOIN beats b ON b.id = f.beat_id
ORDER BY f.created_at DESC;


SELECT
    b.title,
    (
        SELECT COUNT(*)::int
        FROM favorites f
        WHERE f.beat_id = b.id
    ) AS favorite_count
FROM beats b
WHERE b.id = '60322daa-22dc-4224-82d4-49024811a5be';










SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
      'users',
      'artist_profiles',
      'producer_profiles'
  )
ORDER BY
    table_name,
    ordinal_position;







	SELECT
    tc.table_name,
    tc.constraint_type,
    kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('artist_profiles', 'producer_profiles')
  AND kcu.column_name = 'user_id';











  SELECT
    column_name,
    data_type,
    udt_name,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'reviews'
ORDER BY ordinal_position;







CREATE TABLE review_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    review_id UUID NOT NULL
        REFERENCES reviews(id) ON DELETE CASCADE,

    producer_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    reason VARCHAR(100) NOT NULL,

    description TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),

    admin_note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    reviewed_at TIMESTAMPTZ,

    CONSTRAINT unique_producer_review_report
        UNIQUE (review_id, producer_id)
);



SELECT
    column_name,
    data_type,
    column_default,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;




SELECT
    status,
    COUNT(*) AS user_count
FROM users
GROUP BY status;



SELECT
    l.id,
    l.name,
    l.description,
    COUNT(bl.id) AS beat_license_count
FROM licenses l
LEFT JOIN beat_licenses bl ON bl.license_id = l.id
GROUP BY l.id, l.name, l.description
ORDER BY l.name;






BEGIN;

DELETE FROM licenses
WHERE name IN ('Premium', 'Unlimited');

COMMIT;



SELECT id, name, description
FROM licenses
ORDER BY name;








SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;








SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name IN ('beats', 'licenses', 'beat_licenses', 'exclusive_beat_reservations')
ORDER BY table_name, ordinal_position;












SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name IN ('carts', 'cart_items', 'orders', 'order_items', 'payments', 'download_permissions')
ORDER BY table_name, ordinal_position;







ALTER TABLE beat_licenses
ADD COLUMN IF NOT EXISTS max_sales INTEGER NULL CHECK (max_sales IS NULL OR max_sales > 0),
ADD COLUMN IF NOT EXISTS sold_count INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0);




ALTER TABLE beat_licenses
ADD COLUMN IF NOT EXISTS max_sales INTEGER NULL CHECK (max_sales IS NULL OR max_sales > 0),
ADD COLUMN IF NOT EXISTS sold_count INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0);




SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'beats'::regclass;



ALTER TABLE beat_licenses
ADD COLUMN IF NOT EXISTS max_sales INTEGER NULL CHECK (max_sales IS NULL OR max_sales > 0),
ADD COLUMN IF NOT EXISTS sold_count INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0);

ALTER TABLE beats
DROP CONSTRAINT IF EXISTS beats_status_check;

ALTER TABLE beats
ADD CONSTRAINT beats_status_check
CHECK (
  (status)::text = ANY (
    (
      ARRAY[
        'draft'::character varying,
        'published'::character varying,
        'removed'::character varying,
        'sold_exclusive'::character varying
      ]
    )::text[]
  )
);