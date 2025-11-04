CREATE OR REPLACE FUNCTION haversine_distance(
    ref_lat DOUBLE PRECISION,
    ref_lng DOUBLE PRECISION,
    target_lat DOUBLE PRECISION,
    target_lng DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION AS $$
DECLARE
    R CONSTANT DOUBLE PRECISION := 6371; -- Earth radius in km
    dLat DOUBLE PRECISION;
    dLon DOUBLE PRECISION;
    a DOUBLE PRECISION;
    c DOUBLE PRECISION;
BEGIN
    dLat := RADIANS(target_lat - ref_lat);
    dLon := RADIANS(target_lng - ref_lng);

    a := sin(dLat / 2)^2 +
         cos(RADIANS(ref_lat)) * cos(RADIANS(target_lat)) * sin(dLon / 2)^2;
    c := 2 * atan2(sqrt(a), sqrt(1 - a));

    RETURN R * c;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
