import type { FastifyInstance } from 'fastify';
import { getPool } from '../db/pool.js';
import { requireAuth, requireRole } from './authGuard.js';

export async function adminRoutes(app: FastifyInstance) {
  // Every admin endpoint requires authentication and an admin-level role.
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireRole('owner', 'manager'));

  // Platform overview: all values come directly from PostgreSQL.
  app.get('/admin/overview', async () => {
    const pool = getPool();

    const [
      totalsResult,
      fleetResult,
      missionStatusResult,
    ] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM users) AS "totalUsers",
          (SELECT COUNT(*)::int FROM users WHERE role = 'farmer') AS "farmers",
          (SELECT COUNT(*)::int FROM users WHERE role IN ('owner', 'manager', 'operator')) AS "staff",
          (SELECT COUNT(*)::int FROM farms) AS "totalFarms",
          (SELECT COUNT(*)::int FROM fields) AS "totalFields",
          (SELECT COALESCE(SUM(area_ha), 0)::float8 FROM fields) AS "totalAreaHa",
          (SELECT COUNT(*)::int FROM drone_units) AS "totalPhysicalDrones",
          (SELECT COUNT(*)::int FROM drones) AS "droneModels",
          (SELECT COUNT(*)::int FROM missions) AS "totalMissions"
      `),
      pool.query(`
        SELECT status, COUNT(*)::int AS count
        FROM drone_units
        GROUP BY status
        ORDER BY status
      `),
      pool.query(`
        SELECT status, COUNT(*)::int AS count
        FROM missions
        GROUP BY status
        ORDER BY status
      `),
    ]);

    return {
      totals: totalsResult.rows[0],
      fleetByStatus: fleetResult.rows,
      missionsByStatus: missionStatusResult.rows,
    };
  });

  // Registered users. Password hashes and session tokens are never returned.
  app.get('/admin/users', async () => {
    const { rows } = await getPool().query(`
      SELECT id, name, email, role, created_at AS "createdAt"
      FROM users
      ORDER BY created_at DESC
      LIMIT 100
    `);

    return { users: rows };
  });

  // Physical drone units, not the drone model catalogue.
  app.get('/admin/drones', async () => {
    const { rows } = await getPool().query(`
      SELECT
        du.id,
        du.name,
        du.serial_number AS "serialNumber",
        du.model_id AS "modelId",
        d.name AS "modelName",
        du.status,
        du.battery_pct AS "batteryPct",
        du.assigned_to AS "assignedTo",
        u.name AS "assignedUserName",
        du.last_seen_at AS "lastSeenAt",
        du.latitude,
        du.longitude,
        du.created_at AS "createdAt",
        du.updated_at AS "updatedAt"
      FROM drone_units du
      JOIN drones d ON d.id = du.model_id
      LEFT JOIN users u ON u.id = du.assigned_to
      ORDER BY du.created_at DESC
      LIMIT 100
    `);

    return { drones: rows };
  });

  // Recent mission records across the platform.
  app.get('/admin/missions', async () => {
    const { rows } = await getPool().query(`
      SELECT
        m.id,
        m.owner_id AS "ownerId",
        u.name AS "farmerName",
        m.drone_id AS "droneModelId",
        du.name AS "physicalDroneName",
        m.status,
        m.progress_pct AS "progressPct",
        m.created_at AS "createdAt",
        m.started_at AS "startedAt",
        m.completed_at AS "completedAt"
      FROM missions m
      JOIN users u ON u.id = m.owner_id
      LEFT JOIN drone_units du ON du.id = m.drone_unit_id
      ORDER BY m.created_at DESC
      LIMIT 100
    `);

    return { missions: rows };
  });
}