import pool from "../config/db.js";

const ROOM_TYPE_SELECT = `
  SELECT
    rt.id,
    rt.name,
    rt.price,
    rt.description,
    rt.is_active,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'id', rti.id,
            'image_url', rti.image_url,
            'sort_order', rti.sort_order
          )
          ORDER BY rti.sort_order, rti.id
        )
        FROM room_type_images rti
        WHERE rti.room_type_id = rt.id
      ),
      '[]'::json
    ) AS images
  FROM room_types rt
`;

const normalizeImages = (images = []) =>
  images
    .map((image, index) => ({
      image_url: image?.image_url?.trim(),
      sort_order: typeof image?.sort_order === "number" ? image.sort_order : index,
    }))
    .filter((image) => image.image_url);

const replaceRoomTypeImages = async (client, roomTypeId, images = []) => {
  await client.query("DELETE FROM room_type_images WHERE room_type_id = $1", [roomTypeId]);

  const normalizedImages = normalizeImages(images);
  for (const image of normalizedImages) {
    await client.query(
      "INSERT INTO room_type_images (room_type_id, image_url, sort_order) VALUES ($1, $2, $3)",
      [roomTypeId, image.image_url, image.sort_order],
    );
  }
};

const findByIdWithClient = async (client, id) => {
  const result = await client.query(`${ROOM_TYPE_SELECT} WHERE rt.id = $1`, [id]);
  return result.rows[0];
};

export const findAll = async () => {
  const result = await pool.query(`${ROOM_TYPE_SELECT} ORDER BY rt.id ASC`);
  return result.rows;
};

export const findById = async (id) => {
  const result = await pool.query(`${ROOM_TYPE_SELECT} WHERE rt.id = $1`, [id]);
  return result.rows[0];
};

export const createRoomType = async (data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { name, price, description, is_active = true, images = [] } = data;
    const result = await client.query(
      "INSERT INTO room_types (name, price, description, is_active) VALUES ($1, $2, $3, $4) RETURNING id",
      [name, price, description, is_active],
    );

    const roomTypeId = result.rows[0].id;
    await replaceRoomTypeImages(client, roomTypeId, images);

    const roomType = await findByIdWithClient(client, roomTypeId);
    await client.query("COMMIT");
    return roomType;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateRoomType = async (id, data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { name, price, description, is_active } = data;
    const result = await client.query(
      `UPDATE room_types
       SET
          name = COALESCE($1, name),
          price = COALESCE($2, price),
          description = COALESCE($3, description),
          is_active = COALESCE($4, is_active)
       WHERE id = $5
       RETURNING id`,
      [name, price, description, is_active, id],
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    if (data.images !== undefined) {
      await replaceRoomTypeImages(client, id, data.images);
    }

    const roomType = await findByIdWithClient(client, id);
    await client.query("COMMIT");
    return roomType;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const softDeleteRoomType = async (id) => {
  const result = await pool.query("UPDATE room_types SET is_active = false WHERE id = $1 RETURNING id", [id]);

  if (result.rowCount === 0) {
    return null;
  }

  return await findById(id);
};
