import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'stash.db';

// Las fechas de movimientos representan días del calendario local.
export function getLocalDateString(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidExpenseDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    Number(value.slice(0, 4)) > 0;
}

function validateBudgetPeriod(period: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period) ||
      Number(period.slice(0, 4)) === 0) {
    throw new Error('El periodo debe tener formato AAAA-MM.');
  }
}


async function getDatabase() {
  return await SQLite.openDatabaseAsync(
    DATABASE_NAME
  );
}

/* =========================================================
   INICIALIZACIÓN
   ========================================================= */

export async function initDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      foto_perfil TEXT
    );

    CREATE TABLE IF NOT EXISTS cuentas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      tipo TEXT NOT NULL,
      saldo_inicial REAL NOT NULL DEFAULT 0,
      saldo_actual REAL NOT NULL DEFAULT 0,
      color TEXT,

      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      color TEXT,

      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gastos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      cuenta_id INTEGER NOT NULL,
      categoria_id INTEGER,
      monto REAL NOT NULL CHECK (monto > 0),
      fecha TEXT NOT NULL,
      nota TEXT,

      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

      FOREIGN KEY (cuenta_id)
        REFERENCES cuentas(id)
        ON DELETE CASCADE,

      FOREIGN KEY (categoria_id)
        REFERENCES categorias(id)
        ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS presupuestos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      categoria_id INTEGER,
      monto_limite REAL NOT NULL CHECK (monto_limite > 0),
      periodo TEXT NOT NULL,

      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

      FOREIGN KEY (categoria_id)
        REFERENCES categorias(id)
        ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS metas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      monto_objetivo REAL NOT NULL CHECK (monto_objetivo > 0),
      monto_acumulado REAL NOT NULL DEFAULT 0,

      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
    );
  `);

  const userColumns =
    await db.getAllAsync<{
      name: string;
    }>(
      `
      PRAGMA table_info(usuarios)
      `
    );

  const hasProfilePhoto =
    userColumns.some(
      (column) =>
        column.name === 'foto_perfil'
    );

  if (!hasProfilePhoto) {
    await db.execAsync(`
      ALTER TABLE usuarios
      ADD COLUMN foto_perfil TEXT;
    `);
  }

  console.log(
    'Base de datos STASH inicializada'
  );

  return db;
}

/* =========================================================
   USUARIOS
   ========================================================= */

export async function createUser(
  nombre: string,
  correo: string,
  password: string
) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `
    INSERT INTO usuarios (
      nombre,
      correo,
      password
    )
    VALUES (?, ?, ?)
    `,
    nombre.trim(),
    correo.trim().toLowerCase(),
    password
  );

  const userId =
    result.lastInsertRowId;

  await createDefaultCategories(
    userId
  );

  return userId;
}

export async function getUserByEmail(
  correo: string
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT *
    FROM usuarios
    WHERE correo = ?
    `,
    correo.trim().toLowerCase()
  );
}

export async function getUserById(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT
      id,
      nombre,
      correo,
      foto_perfil

    FROM usuarios

    WHERE id = ?
    `,
    usuarioId
  );
}

export async function updateUserProfile(
  usuarioId: number,
  nombre: string,
  fotoPerfil: string | null
) {
  const db = await getDatabase();

  if (!nombre.trim()) {
    throw new Error(
      'El nombre es obligatorio.'
    );
  }

  await db.runAsync(
    `
    UPDATE usuarios

    SET
      nombre = ?,
      foto_perfil = ?

    WHERE id = ?
    `,
    nombre.trim(),
    fotoPerfil,
    usuarioId
  );
}

export async function updateUserPassword(
  usuarioId: number,
  passwordActual: string,
  passwordNueva: string
) {
  const db = await getDatabase();

  const user =
    await db.getFirstAsync<{
      password: string;
    }>(
      `
      SELECT password
      FROM usuarios
      WHERE id = ?
      `,
      usuarioId
    );

  if (!user) {
    throw new Error(
      'Usuario no encontrado.'
    );
  }

  if (
    user.password !==
    passwordActual
  ) {
    throw new Error(
      'La contraseña actual es incorrecta.'
    );
  }

  if (
    passwordNueva.length < 6
  ) {
    throw new Error(
      'La nueva contraseña debe tener al menos 6 caracteres.'
    );
  }

  await db.runAsync(
    `
    UPDATE usuarios
    SET password = ?
    WHERE id = ?
    `,
    passwordNueva,
    usuarioId
  );
}

/* =========================================================
   CATEGORÍAS
   ========================================================= */

export async function createDefaultCategories(
  usuarioId: number
) {
  const db = await getDatabase();

  const categories = [
    ['Comida', '#8DBD91'],
    ['Transporte', '#76AEDD'],
    ['Servicios', '#E5A3C2'],
    ['Entretenimiento', '#E8D27C'],
    ['Renta', '#E56A70'],
    ['Otros', '#B49ADE'],
  ];

  for (const category of categories) {
    await db.runAsync(
      `
      INSERT INTO categorias (
        usuario_id,
        nombre,
        color
      )

      SELECT ?, ?, ?

      WHERE NOT EXISTS (
        SELECT 1
        FROM categorias
        WHERE usuario_id = ?
        AND nombre = ?
      )
      `,
      usuarioId,
      category[0],
      category[1],
      usuarioId,
      category[0]
    );
  }
}

export async function getCategories(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `
    SELECT *
    FROM categorias
    WHERE usuario_id = ?
    ORDER BY nombre
    `,
    usuarioId
  );
}

export async function getCategoryById(
  categoriaId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT *
    FROM categorias
    WHERE id = ?
    AND usuario_id = ?
    `,
    categoriaId,
    usuarioId
  );
}

export async function createCategory(
  usuarioId: number,
  nombre: string,
  color: string
) {
  const db = await getDatabase();

  if (!nombre.trim()) {
    throw new Error(
      'El nombre de la categoría es obligatorio.'
    );
  }

  const existingCategory =
    await db.getFirstAsync(
      `
      SELECT id
      FROM categorias
      WHERE usuario_id = ?
      AND LOWER(nombre) = LOWER(?)
      `,
      usuarioId,
      nombre.trim()
    );

  if (existingCategory) {
    throw new Error(
      'Ya existe una categoría con ese nombre.'
    );
  }

  const result =
    await db.runAsync(
      `
      INSERT INTO categorias (
        usuario_id,
        nombre,
        color
      )
      VALUES (?, ?, ?)
      `,
      usuarioId,
      nombre.trim(),
      color
    );

  return result.lastInsertRowId;
}

export async function updateCategory(
  categoriaId: number,
  usuarioId: number,
  nombre: string,
  color: string
) {
  const db = await getDatabase();

  if (!nombre.trim()) {
    throw new Error(
      'El nombre de la categoría es obligatorio.'
    );
  }

  const duplicate =
    await db.getFirstAsync(
      `
      SELECT id
      FROM categorias

      WHERE usuario_id = ?
      AND LOWER(nombre) = LOWER(?)
      AND id != ?
      `,
      usuarioId,
      nombre.trim(),
      categoriaId
    );

  if (duplicate) {
    throw new Error(
      'Ya existe otra categoría con ese nombre.'
    );
  }

  await db.runAsync(
    `
    UPDATE categorias

    SET
      nombre = ?,
      color = ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    nombre.trim(),
    color,
    categoriaId,
    usuarioId
  );
}

export async function deleteCategory(
  categoriaId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  await db.runAsync(
    `
    DELETE FROM categorias
    WHERE id = ?
    AND usuario_id = ?
    `,
    categoriaId,
    usuarioId
  );
}

/* =========================================================
   CUENTAS FINANCIERAS
   ========================================================= */

export async function createAccount(
  usuarioId: number,
  nombre: string,
  tipo: string,
  saldoInicial: number,
  color: string
) {
  const db = await getDatabase();

  const result =
    await db.runAsync(
      `
      INSERT INTO cuentas (
        usuario_id,
        nombre,
        tipo,
        saldo_inicial,
        saldo_actual,
        color
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      usuarioId,
      nombre.trim(),
      tipo,
      saldoInicial,
      saldoInicial,
      color
    );

  return result.lastInsertRowId;
}

export async function getAccounts(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `
    SELECT *
    FROM cuentas
    WHERE usuario_id = ?
    ORDER BY id DESC
    `,
    usuarioId
  );
}

export async function getAccountById(
  cuentaId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT *
    FROM cuentas
    WHERE id = ?
    AND usuario_id = ?
    `,
    cuentaId,
    usuarioId
  );
}

export async function updateAccount(
  cuentaId: number,
  usuarioId: number,
  nombre: string,
  tipo: string,
  color: string
) {
  const db = await getDatabase();

  await db.runAsync(
    `
    UPDATE cuentas

    SET
      nombre = ?,
      tipo = ?,
      color = ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    nombre.trim(),
    tipo,
    color,
    cuentaId,
    usuarioId
  );
}

export async function adjustAccountBalance(
  cuentaId: number,
  usuarioId: number,
  cantidad: number
) {
  const db = await getDatabase();

  await db.runAsync(
    `
    UPDATE cuentas

    SET saldo_actual =
      saldo_actual + ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    cantidad,
    cuentaId,
    usuarioId
  );
}

/* =========================================================
   GASTOS
   ========================================================= */

export async function createExpense(
  usuarioId: number,
  cuentaId: number,
  categoriaId: number | null,
  monto: number,
  fecha: string,
  nota?: string
) {
  const db = await getDatabase();

  if (!Number.isFinite(monto) || monto <= 0) {
    throw new Error(
      'El monto del gasto debe ser mayor que cero.'
    );
  }

  fecha = fecha.trim();
  if (!isValidExpenseDate(fecha)) {
    throw new Error('Ingresa una fecha válida en formato AAAA-MM-DD.');
  }

  await db.withTransactionAsync(
    async () => {
      const account =
        await db.getFirstAsync<{
          saldo_actual: number;
        }>(
          `
          SELECT saldo_actual
          FROM cuentas

          WHERE id = ?
          AND usuario_id = ?
          `,
          cuentaId,
          usuarioId
        );

      if (!account) {
        throw new Error(
          'La cuenta seleccionada no existe.'
        );
      }

      if (categoriaId !== null) {
        const category = await db.getFirstAsync<{ id: number }>(
          'SELECT id FROM categorias WHERE id = ? AND usuario_id = ?',
          categoriaId,
          usuarioId
        );
        if (!category) throw new Error('La categoría seleccionada no existe.');
      }

      await db.runAsync(
        `
        INSERT INTO gastos (
          usuario_id,
          cuenta_id,
          categoria_id,
          monto,
          fecha,
          nota
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        usuarioId,
        cuentaId,
        categoriaId,
        monto,
        fecha,
        nota?.trim() || null
      );

      await db.runAsync(
        `
        UPDATE cuentas

        SET saldo_actual =
          saldo_actual - ?

        WHERE id = ?
        AND usuario_id = ?
        `,
        monto,
        cuentaId,
        usuarioId
      );
    }
  );
}

export async function getExpenses(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `
    SELECT
      gastos.id,
      gastos.monto,
      gastos.fecha,
      gastos.nota,

      categorias.id AS categoria_id,
      categorias.nombre AS categoria,
      categorias.color AS categoria_color,

      cuentas.id AS cuenta_id,
      cuentas.nombre AS cuenta,
      cuentas.tipo AS tipo_cuenta

    FROM gastos

    INNER JOIN cuentas
      ON gastos.cuenta_id =
         cuentas.id

    LEFT JOIN categorias
      ON gastos.categoria_id =
         categorias.id

    WHERE gastos.usuario_id = ?

    ORDER BY
      gastos.fecha DESC,
      gastos.id DESC
    `,
    usuarioId
  );
}

export async function getRecentExpenses(
  usuarioId: number,
  limite = 5
) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `
    SELECT
      gastos.id,
      gastos.monto,
      gastos.fecha,
      gastos.nota,

      categorias.nombre
        AS categoria,

      categorias.color
        AS categoria_color,

      cuentas.nombre
        AS cuenta,

      cuentas.tipo
        AS tipo_cuenta

    FROM gastos

    INNER JOIN cuentas
      ON gastos.cuenta_id =
         cuentas.id

    LEFT JOIN categorias
      ON gastos.categoria_id =
         categorias.id

    WHERE gastos.usuario_id = ?

    ORDER BY
      gastos.fecha DESC,
      gastos.id DESC

    LIMIT ?
    `,
    usuarioId,
    limite
  );
}

export async function getExpenseById(
  gastoId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT
      gastos.id,
      gastos.usuario_id,
      gastos.cuenta_id,
      gastos.categoria_id,
      gastos.monto,
      gastos.fecha,
      gastos.nota,

      categorias.nombre
        AS categoria,

      categorias.color
        AS categoria_color,

      cuentas.nombre
        AS cuenta,

      cuentas.tipo
        AS tipo_cuenta

    FROM gastos

    INNER JOIN cuentas
      ON gastos.cuenta_id =
         cuentas.id

    LEFT JOIN categorias
      ON gastos.categoria_id =
         categorias.id

    WHERE gastos.id = ?
    AND gastos.usuario_id = ?
    `,
    gastoId,
    usuarioId
  );
}

export async function updateExpense(
  gastoId: number,
  usuarioId: number,
  nuevaCuentaId: number,
  nuevaCategoriaId:
    number | null,
  nuevoMonto: number,
  nuevaFecha: string,
  nuevaNota?: string
) {
  const db = await getDatabase();

  if (!Number.isFinite(nuevoMonto) || nuevoMonto <= 0) {
    throw new Error(
      'El monto del gasto debe ser mayor que cero.'
    );
  }

  nuevaFecha = nuevaFecha.trim();
  if (!isValidExpenseDate(nuevaFecha)) {
    throw new Error('Ingresa una fecha válida en formato AAAA-MM-DD.');
  }

  await db.withTransactionAsync(
    async () => {
      const oldExpense =
        await db.getFirstAsync<{
          cuenta_id: number;
          monto: number;
        }>(
          `
          SELECT
            cuenta_id,
            monto

          FROM gastos

          WHERE id = ?
          AND usuario_id = ?
          `,
          gastoId,
          usuarioId
        );

      if (!oldExpense) {
        throw new Error(
          'El gasto no existe.'
        );
      }

      const newAccount =
        await db.getFirstAsync<{
          id: number;
        }>(
          `
          SELECT id
          FROM cuentas

          WHERE id = ?
          AND usuario_id = ?
          `,
          nuevaCuentaId,
          usuarioId
        );

      if (!newAccount) {
        throw new Error(
          'La nueva cuenta seleccionada no existe.'
        );
      }

      if (
        nuevaCategoriaId !== null
      ) {
        const category =
          await db.getFirstAsync<{
            id: number;
          }>(
            `
            SELECT id
            FROM categorias

            WHERE id = ?
            AND usuario_id = ?
            `,
            nuevaCategoriaId,
            usuarioId
          );

        if (!category) {
          throw new Error(
            'La categoría seleccionada no existe.'
          );
        }
      }

      await db.runAsync(
        `
        UPDATE cuentas

        SET saldo_actual =
          saldo_actual + ?

        WHERE id = ?
        AND usuario_id = ?
        `,
        oldExpense.monto,
        oldExpense.cuenta_id,
        usuarioId
      );

      await db.runAsync(
        `
        UPDATE gastos

        SET
          cuenta_id = ?,
          categoria_id = ?,
          monto = ?,
          fecha = ?,
          nota = ?

        WHERE id = ?
        AND usuario_id = ?
        `,
        nuevaCuentaId,
        nuevaCategoriaId,
        nuevoMonto,
        nuevaFecha,
        nuevaNota?.trim() ||
          null,
        gastoId,
        usuarioId
      );

      await db.runAsync(
        `
        UPDATE cuentas

        SET saldo_actual =
          saldo_actual - ?

        WHERE id = ?
        AND usuario_id = ?
        `,
        nuevoMonto,
        nuevaCuentaId,
        usuarioId
      );
    }
  );
}

export async function deleteExpense(
  gastoId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  await db.withTransactionAsync(
    async () => {
      const expense =
        await db.getFirstAsync<{
          cuenta_id: number;
          monto: number;
        }>(
          `
          SELECT
            cuenta_id,
            monto

          FROM gastos

          WHERE id = ?
          AND usuario_id = ?
          `,
          gastoId,
          usuarioId
        );

      if (!expense) {
        throw new Error(
          'El gasto no existe.'
        );
      }

      await db.runAsync(
        `
        UPDATE cuentas

        SET saldo_actual =
          saldo_actual + ?

        WHERE id = ?
        AND usuario_id = ?
        `,
        expense.monto,
        expense.cuenta_id,
        usuarioId
      );

      await db.runAsync(
        `
        DELETE FROM gastos

        WHERE id = ?
        AND usuario_id = ?
        `,
        gastoId,
        usuarioId
      );
    }
  );
}

/* =========================================================
   PRESUPUESTOS
   ========================================================= */

/* =========================================================
   PRESUPUESTOS
   ========================================================= */

/*
  El periodo se guarda con formato:

  YYYY-MM

  Ejemplo:
  2026-11

  De esta forma podemos relacionar el presupuesto
  con los gastos del mismo mes.
*/

export async function createBudget(
  usuarioId: number,
  categoriaId: number,
  montoLimite: number,
  periodo: string
) {
  validateBudgetPeriod(periodo);
  const db = await getDatabase();

  if (!Number.isFinite(montoLimite) || montoLimite <= 0) {
    throw new Error(
      'El límite del presupuesto debe ser mayor que cero.'
    );
  }

  const category =
    await db.getFirstAsync<{
      id: number;
    }>(
      `
      SELECT id
      FROM categorias

      WHERE id = ?
      AND usuario_id = ?
      `,
      categoriaId,
      usuarioId
    );

  if (!category) {
    throw new Error(
      'La categoría seleccionada no existe.'
    );
  }

  const existingBudget =
    await db.getFirstAsync<{
      id: number;
    }>(
      `
      SELECT id
      FROM presupuestos

      WHERE usuario_id = ?
      AND categoria_id = ?
      AND periodo = ?
      `,
      usuarioId,
      categoriaId,
      periodo
    );

  if (existingBudget) {
    throw new Error(
      'Ya existe un presupuesto para esta categoría en el periodo seleccionado.'
    );
  }

  const result =
    await db.runAsync(
      `
      INSERT INTO presupuestos (
        usuario_id,
        categoria_id,
        monto_limite,
        periodo
      )
      VALUES (?, ?, ?, ?)
      `,
      usuarioId,
      categoriaId,
      montoLimite,
      periodo
    );

  return result.lastInsertRowId;
}

/* =========================================================
   LISTADO DE PRESUPUESTOS
   ========================================================= */

export async function getBudgets(
  usuarioId: number,
  periodo?: string
) {
  const db = await getDatabase();

  let periodFilter = '';

  const params: (
    | number
    | string
  )[] = [usuarioId];

  if (periodo) {
    periodFilter = `
      AND p.periodo = ?
    `;

    params.push(periodo);
  }

  return await db.getAllAsync<{
    id: number;
    categoria_id: number;
    categoria: string;
    categoria_color: string | null;
    monto_limite: number;
    periodo: string;
    gastado: number;
    disponible: number;
    porcentaje: number;
  }>(
    `
    SELECT
      p.id,
      p.categoria_id,

      c.nombre
        AS categoria,

      c.color
        AS categoria_color,

      p.monto_limite,
      p.periodo,

      COALESCE(
        SUM(g.monto),
        0
      ) AS gastado,

      p.monto_limite -
      COALESCE(
        SUM(g.monto),
        0
      ) AS disponible,

      CASE
        WHEN p.monto_limite > 0
        THEN (
          COALESCE(
            SUM(g.monto),
            0
          ) /
          p.monto_limite
        ) * 100

        ELSE 0
      END AS porcentaje

    FROM presupuestos p

    INNER JOIN categorias c
      ON p.categoria_id = c.id

    LEFT JOIN gastos g
      ON g.usuario_id = p.usuario_id
      AND g.categoria_id = p.categoria_id
      AND SUBSTR(
        g.fecha,
        1,
        7
      ) = p.periodo

    WHERE p.usuario_id = ?

    ${periodFilter}

    GROUP BY
      p.id,
      p.categoria_id,
      c.nombre,
      c.color,
      p.monto_limite,
      p.periodo

    ORDER BY
      p.periodo DESC,
      c.nombre ASC
    `,
    ...params
  );
}

/* =========================================================
   OBTENER UN PRESUPUESTO
   ========================================================= */

export async function getBudgetById(
  presupuestoId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync<{
    id: number;
    categoria_id: number;
    categoria: string;
    categoria_color: string | null;

    monto_limite: number;
    periodo: string;

    gastado: number;
    disponible: number;
    porcentaje: number;
  }>(
    `
    SELECT
      p.id,
      p.categoria_id,

      c.nombre
        AS categoria,

      c.color
        AS categoria_color,

      p.monto_limite,
      p.periodo,

      COALESCE(
        SUM(g.monto),
        0
      ) AS gastado,

      p.monto_limite -
      COALESCE(
        SUM(g.monto),
        0
      ) AS disponible,

      CASE
        WHEN p.monto_limite > 0

        THEN (
          COALESCE(
            SUM(g.monto),
            0
          ) /
          p.monto_limite
        ) * 100

        ELSE 0
      END AS porcentaje

    FROM presupuestos p

    INNER JOIN categorias c
      ON p.categoria_id = c.id

    LEFT JOIN gastos g
      ON g.usuario_id = p.usuario_id
      AND g.categoria_id = p.categoria_id
      AND SUBSTR(
        g.fecha,
        1,
        7
      ) = p.periodo

    WHERE p.id = ?
    AND p.usuario_id = ?

    GROUP BY
      p.id,
      p.categoria_id,
      c.nombre,
      c.color,
      p.monto_limite,
      p.periodo
    `,
    presupuestoId,
    usuarioId
  );
}

/* =========================================================
   EDITAR PRESUPUESTO
   ========================================================= */

export async function updateBudget(
  presupuestoId: number,
  usuarioId: number,
  categoriaId: number,
  montoLimite: number,
  periodo: string
) {
  validateBudgetPeriod(periodo);
  const db = await getDatabase();

  if (!Number.isFinite(montoLimite) || montoLimite <= 0) {
    throw new Error(
      'El límite del presupuesto debe ser mayor que cero.'
    );
  }

  const category =
    await db.getFirstAsync<{
      id: number;
    }>(
      `
      SELECT id
      FROM categorias

      WHERE id = ?
      AND usuario_id = ?
      `,
      categoriaId,
      usuarioId
    );

  if (!category) {
    throw new Error(
      'La categoría seleccionada no existe.'
    );
  }

  const duplicate =
    await db.getFirstAsync<{
      id: number;
    }>(
      `
      SELECT id
      FROM presupuestos

      WHERE usuario_id = ?
      AND categoria_id = ?
      AND periodo = ?
      AND id != ?
      `,
      usuarioId,
      categoriaId,
      periodo,
      presupuestoId
    );

  if (duplicate) {
    throw new Error(
      'Ya existe otro presupuesto para esta categoría en ese periodo.'
    );
  }

  await db.runAsync(
    `
    UPDATE presupuestos

    SET
      categoria_id = ?,
      monto_limite = ?,
      periodo = ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    categoriaId,
    montoLimite,
    periodo,
    presupuestoId,
    usuarioId
  );
}

/* =========================================================
   ELIMINAR PRESUPUESTO
   ========================================================= */

export async function deleteBudget(
  presupuestoId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  await db.runAsync(
    `
    DELETE FROM presupuestos

    WHERE id = ?
    AND usuario_id = ?
    `,
    presupuestoId,
    usuarioId
  );
}

/* =========================================================
   RESUMEN DE PRESUPUESTOS
   ========================================================= */

export async function getBudgetSummary(
  usuarioId: number,
  periodo: string
) {
  const budgets =
    await getBudgets(
      usuarioId,
      periodo
    );

  const totalLimite =
    budgets.reduce(
      (sum, budget) =>
        sum +
        Number(
          budget.monto_limite
        ),
      0
    );

  const totalGastado =
    budgets.reduce(
      (sum, budget) =>
        sum +
        Number(
          budget.gastado
        ),
      0
    );

  const disponible =
    totalLimite -
    totalGastado;

  const porcentaje =
    totalLimite > 0
      ? (
          totalGastado /
          totalLimite
        ) * 100
      : 0;

  const excedidos =
    budgets.filter(
      (budget) =>
        budget.gastado >
        budget.monto_limite
    ).length;

  return {
    totalLimite,
    totalGastado,
    disponible,
    porcentaje,
    totalPresupuestos:
      budgets.length,
    excedidos,
  };
}

/* =========================================================
   METAS
   ========================================================= */

export async function createGoal(
  usuarioId: number,
  nombre: string,
  montoObjetivo: number
) {
  const db = await getDatabase();

  const result =
    await db.runAsync(
      `
      INSERT INTO metas (
        usuario_id,
        nombre,
        monto_objetivo
      )
      VALUES (?, ?, ?)
      `,
      usuarioId,
      nombre.trim(),
      montoObjetivo
    );

  return result.lastInsertRowId;
}

export async function getGoals(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `
    SELECT *,

      CASE
        WHEN monto_objetivo > 0

        THEN
          (
            monto_acumulado /
            monto_objetivo
          ) * 100

        ELSE 0
      END AS porcentaje

    FROM metas

    WHERE usuario_id = ?
    `,
    usuarioId
  );
}

export async function getGoalById(
  metaId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    `
    SELECT *,

      CASE
        WHEN monto_objetivo > 0

        THEN
          (
            monto_acumulado /
            monto_objetivo
          ) * 100

        ELSE 0
      END AS porcentaje

    FROM metas

    WHERE id = ?
    AND usuario_id = ?
    `,
    metaId,
    usuarioId
  );
}

export async function updateGoal(
  metaId: number,
  usuarioId: number,
  nombre: string,
  montoObjetivo: number
) {
  const db = await getDatabase();

  if (!nombre.trim()) {
    throw new Error(
      'El nombre de la meta es obligatorio.'
    );
  }

  if (montoObjetivo <= 0) {
    throw new Error(
      'El monto objetivo debe ser mayor que cero.'
    );
  }

  await db.runAsync(
    `
    UPDATE metas

    SET
      nombre = ?,
      monto_objetivo = ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    nombre.trim(),
    montoObjetivo,
    metaId,
    usuarioId
  );
}

export async function adjustGoalAmount(
  metaId: number,
  usuarioId: number,
  cantidad: number
) {
  const db = await getDatabase();

  const goal =
    await db.getFirstAsync<{
      monto_acumulado: number;
    }>(
      `
      SELECT monto_acumulado

      FROM metas

      WHERE id = ?
      AND usuario_id = ?
      `,
      metaId,
      usuarioId
    );

  if (!goal) {
    throw new Error(
      'La meta no existe.'
    );
  }

  const nuevoMonto =
    goal.monto_acumulado +
    cantidad;

  if (nuevoMonto < 0) {
    throw new Error(
      'No puedes retirar más dinero del que tienes ahorrado.'
    );
  }

  await db.runAsync(
    `
    UPDATE metas

    SET monto_acumulado = ?

    WHERE id = ?
    AND usuario_id = ?
    `,
    nuevoMonto,
    metaId,
    usuarioId
  );
}

export async function deleteGoal(
  metaId: number,
  usuarioId: number
) {
  const db = await getDatabase();

  await db.runAsync(
    `
    DELETE FROM metas

    WHERE id = ?
    AND usuario_id = ?
    `,
    metaId,
    usuarioId
  );
}

export async function getTotalSavings(
  usuarioId: number
) {
  const db = await getDatabase();

  const result =
    await db.getFirstAsync<{
      total: number;
    }>(
      `
      SELECT
        COALESCE(
          SUM(monto_acumulado),
          0
        ) AS total

      FROM metas

      WHERE usuario_id = ?
      `,
      usuarioId
    );

  return result?.total ?? 0;
}

export async function getSavingsProgress(
  usuarioId: number
) {
  const db = await getDatabase();

  const result =
    await db.getFirstAsync<{
      acumulado: number;
      objetivo: number;
    }>(
      `
      SELECT
        COALESCE(
          SUM(monto_acumulado),
          0
        ) AS acumulado,

        COALESCE(
          SUM(monto_objetivo),
          0
        ) AS objetivo

      FROM metas

      WHERE usuario_id = ?
      `,
      usuarioId
    );

  const acumulado =
    result?.acumulado ?? 0;

  const objetivo =
    result?.objetivo ?? 0;

  const porcentaje =
    objetivo > 0
      ? (
          acumulado /
          objetivo
        ) * 100
      : 0;

  return {
    acumulado,
    objetivo,
    porcentaje,
  };
}

/* =========================================================
   DASHBOARD
   ========================================================= */

export async function getTotalBalance(
  usuarioId: number
) {
  const db = await getDatabase();

  const result =
    await db.getFirstAsync<{
      total: number;
    }>(
      `
      SELECT
        COALESCE(
          SUM(saldo_actual),
          0
        ) AS total

      FROM cuentas

      WHERE usuario_id = ?
      `,
      usuarioId
    );

  return result?.total ?? 0;
}

export async function getExpenseCount(
  usuarioId: number
) {
  const db = await getDatabase();

  const result =
    await db.getFirstAsync<{
      total: number;
    }>(
      `
      SELECT COUNT(*) AS total

      FROM gastos

      WHERE usuario_id = ?
      `,
      usuarioId
    );

  return result?.total ?? 0;
}

/* =========================================================
   REPORTES
   ========================================================= */

/*
  Las fechas deben enviarse en formato:

  YYYY-MM-DD

  Ejemplo:

  fechaInicio = "2026-11-01"
  fechaFin = "2026-11-30"

  Si no se envían fechas, el reporte usa
  todos los gastos registrados.
*/

function buildExpenseDateFilter(
  alias: string,
  fechaInicio?: string,
  fechaFin?: string
) {
  let sql = '';

  const params: string[] = [];

  if (fechaInicio) {
    sql += `
      AND ${alias}.fecha >= ?
    `;

    params.push(fechaInicio);
  }

  if (fechaFin) {
    sql += `
      AND ${alias}.fecha <= ?
    `;

    params.push(fechaFin);
  }

  return {
    sql,
    params,
  };
}

/* =========================================================
   RESUMEN GENERAL DEL REPORTE
   ========================================================= */

export async function getReportSummary(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'gastos',
      fechaInicio,
      fechaFin
    );

  const expenses =
    await db.getFirstAsync<{
      total_gastos: number;
      movimientos: number;
    }>(
      `
      SELECT
        COALESCE(
          SUM(gastos.monto),
          0
        ) AS total_gastos,

        COUNT(gastos.id)
          AS movimientos

      FROM gastos

      WHERE gastos.usuario_id = ?

      ${filter.sql}
      `,
      usuarioId,
      ...filter.params
    );

  const accounts =
    await db.getFirstAsync<{
      total_cuentas: number;
      saldo_total: number;
    }>(
      `
      SELECT
        COUNT(id)
          AS total_cuentas,

        COALESCE(
          SUM(saldo_actual),
          0
        ) AS saldo_total

      FROM cuentas

      WHERE usuario_id = ?
      `,
      usuarioId
    );

  const savings =
    await getSavingsProgress(
      usuarioId
    );

  return {
    saldoDisponible:
      accounts?.saldo_total ?? 0,

    totalGastos:
      expenses?.total_gastos ?? 0,

    totalAhorrado:
      savings.acumulado,

    objetivoAhorro:
      savings.objetivo,

    porcentajeAhorro:
      savings.porcentaje,

    movimientos:
      expenses?.movimientos ?? 0,

    totalCuentas:
      accounts?.total_cuentas ?? 0,
  };
}

/* =========================================================
   ESTADÍSTICAS GENERALES
   ========================================================= */

export async function getReportStatistics(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'gastos',
      fechaInicio,
      fechaFin
    );

  const general =
    await db.getFirstAsync<{
      total_gastos: number;
      gasto_promedio: number;
      gasto_mayor: number;
      movimientos: number;
    }>(
      `
      SELECT
        COALESCE(
          SUM(gastos.monto),
          0
        ) AS total_gastos,

        COALESCE(
          AVG(gastos.monto),
          0
        ) AS gasto_promedio,

        COALESCE(
          MAX(gastos.monto),
          0
        ) AS gasto_mayor,

        COUNT(gastos.id)
          AS movimientos

      FROM gastos

      WHERE gastos.usuario_id = ?

      ${filter.sql}
      `,
      usuarioId,
      ...filter.params
    );

  const categoryFilter =
    buildExpenseDateFilter(
      'g',
      fechaInicio,
      fechaFin
    );

  const topCategory =
    await db.getFirstAsync<{
      categoria: string;
      color: string | null;
      total: number;
      movimientos: number;
    }>(
      `
      SELECT
        COALESCE(
          c.nombre,
          'Sin categoría'
        ) AS categoria,

        c.color AS color,

        COALESCE(
          SUM(g.monto),
          0
        ) AS total,

        COUNT(g.id)
          AS movimientos

      FROM gastos g

      LEFT JOIN categorias c
        ON g.categoria_id = c.id

      WHERE g.usuario_id = ?

      ${categoryFilter.sql}

      GROUP BY
        g.categoria_id,
        c.nombre,
        c.color

      ORDER BY
        total DESC

      LIMIT 1
      `,
      usuarioId,
      ...categoryFilter.params
    );

  const accountFilter =
    buildExpenseDateFilter(
      'g',
      fechaInicio,
      fechaFin
    );

  const topAccount =
    await db.getFirstAsync<{
      cuenta: string;
      tipo: string;
      movimientos: number;
      total: number;
    }>(
      `
      SELECT
        c.nombre AS cuenta,
        c.tipo AS tipo,

        COUNT(g.id)
          AS movimientos,

        COALESCE(
          SUM(g.monto),
          0
        ) AS total

      FROM gastos g

      INNER JOIN cuentas c
        ON g.cuenta_id = c.id

      WHERE g.usuario_id = ?

      ${accountFilter.sql}

      GROUP BY
        g.cuenta_id,
        c.nombre,
        c.tipo

      ORDER BY
        movimientos DESC,
        total DESC

      LIMIT 1
      `,
      usuarioId,
      ...accountFilter.params
    );

  return {
    totalGastos:
      general?.total_gastos ?? 0,

    gastoPromedio:
      general?.gasto_promedio ?? 0,

    gastoMayor:
      general?.gasto_mayor ?? 0,

    movimientos:
      general?.movimientos ?? 0,

    categoriaPrincipal:
      topCategory?.categoria ??
      'Sin datos',

    categoriaPrincipalColor:
      topCategory?.color ?? null,

    categoriaPrincipalTotal:
      topCategory?.total ?? 0,

    cuentaMasUtilizada:
      topAccount?.cuenta ??
      'Sin datos',

    cuentaMasUtilizadaTipo:
      topAccount?.tipo ?? '',

    cuentaMasUtilizadaMovimientos:
      topAccount?.movimientos ?? 0,

    cuentaMasUtilizadaTotal:
      topAccount?.total ?? 0,
  };
}

/* =========================================================
   GASTOS POR CATEGORÍA
   ========================================================= */

export async function getExpensesByCategory(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'g',
      fechaInicio,
      fechaFin
    );

  const rows =
    await db.getAllAsync<{
      categoria_id: number | null;
      categoria: string;
      color: string | null;
      total: number;
      movimientos: number;
    }>(
      `
      SELECT
        c.id AS categoria_id,

        COALESCE(
          c.nombre,
          'Sin categoría'
        ) AS categoria,

        c.color AS color,

        COALESCE(
          SUM(g.monto),
          0
        ) AS total,

        COUNT(g.id)
          AS movimientos

      FROM gastos g

      LEFT JOIN categorias c
        ON g.categoria_id = c.id

      WHERE g.usuario_id = ?

      ${filter.sql}

      GROUP BY
        g.categoria_id,
        c.id,
        c.nombre,
        c.color

      ORDER BY
        total DESC
      `,
      usuarioId,
      ...filter.params
    );

  const totalGeneral =
    rows.reduce(
      (sum, item) =>
        sum + item.total,
      0
    );

  return rows.map(
    (item) => ({
      ...item,

      porcentaje:
        totalGeneral > 0
          ? (
              item.total /
              totalGeneral
            ) * 100
          : 0,
    })
  );
}

/* =========================================================
   GASTOS POR MES
   ========================================================= */

export async function getExpensesByMonth(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'gastos',
      fechaInicio,
      fechaFin
    );

  return await db.getAllAsync<{
    mes: string;
    total: number;
    movimientos: number;
  }>(
    `
    SELECT
      SUBSTR(
        gastos.fecha,
        1,
        7
      ) AS mes,

      COALESCE(
        SUM(gastos.monto),
        0
      ) AS total,

      COUNT(gastos.id)
        AS movimientos

    FROM gastos

    WHERE gastos.usuario_id = ?

    ${filter.sql}

    GROUP BY
      SUBSTR(
        gastos.fecha,
        1,
        7
      )

    ORDER BY
      mes ASC
    `,
    usuarioId,
    ...filter.params
  );
}

/* =========================================================
   USO DE CUENTAS
   ========================================================= */

export async function getAccountUsageReport(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'g',
      fechaInicio,
      fechaFin
    );

  return await db.getAllAsync<{
    cuenta_id: number;
    cuenta: string;
    tipo: string;
    color: string | null;
    movimientos: number;
    total_gastado: number;
  }>(
    `
    SELECT
      c.id AS cuenta_id,
      c.nombre AS cuenta,
      c.tipo AS tipo,
      c.color AS color,

      COUNT(g.id)
        AS movimientos,

      COALESCE(
        SUM(g.monto),
        0
      ) AS total_gastado

    FROM cuentas c

    LEFT JOIN gastos g
      ON g.cuenta_id = c.id
      AND g.usuario_id = ?

      ${
        fechaInicio
          ? `AND g.fecha >= ?`
          : ''
      }

      ${
        fechaFin
          ? `AND g.fecha <= ?`
          : ''
      }

    WHERE c.usuario_id = ?

    GROUP BY
      c.id,
      c.nombre,
      c.tipo,
      c.color

    ORDER BY
      movimientos DESC,
      total_gastado DESC
    `,
    usuarioId,
    ...(fechaInicio
      ? [fechaInicio]
      : []),
    ...(fechaFin
      ? [fechaFin]
      : []),
    usuarioId
  );
}

/* =========================================================
   HISTORIAL PARA REPORTES
   ========================================================= */

export async function getReportHistory(
  usuarioId: number,
  fechaInicio?: string,
  fechaFin?: string
) {
  const db = await getDatabase();

  const filter =
    buildExpenseDateFilter(
      'g',
      fechaInicio,
      fechaFin
    );

  return await db.getAllAsync<{
    id: number;
    monto: number;
    fecha: string;
    nota: string | null;

    categoria_id: number | null;
    categoria: string;
    categoria_color: string | null;

    cuenta_id: number;
    cuenta: string;
    tipo_cuenta: string;
  }>(
    `
    SELECT
      g.id,
      g.monto,
      g.fecha,
      g.nota,

      c.id AS categoria_id,

      COALESCE(
        c.nombre,
        'Sin categoría'
      ) AS categoria,

      c.color
        AS categoria_color,

      a.id AS cuenta_id,
      a.nombre AS cuenta,
      a.tipo AS tipo_cuenta

    FROM gastos g

    INNER JOIN cuentas a
      ON g.cuenta_id = a.id

    LEFT JOIN categorias c
      ON g.categoria_id = c.id

    WHERE g.usuario_id = ?

    ${filter.sql}

    ORDER BY
      g.fecha DESC,
      g.id DESC
    `,
    usuarioId,
    ...filter.params
  );
}

/* =========================================================
   RESUMEN DE CUENTAS PARA EL REPORTE
   ========================================================= */

export async function getAccountsReport(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync<{
    id: number;
    nombre: string;
    tipo: string;
    saldo_inicial: number;
    saldo_actual: number;
    color: string | null;
  }>(
    `
    SELECT
      id,
      nombre,
      tipo,
      saldo_inicial,
      saldo_actual,
      color

    FROM cuentas

    WHERE usuario_id = ?

    ORDER BY
      saldo_actual DESC,
      nombre ASC
    `,
    usuarioId
  );
}

/* =========================================================
   RESUMEN COMPLETO DE METAS PARA EL REPORTE
   ========================================================= */

export async function getGoalsReport(
  usuarioId: number
) {
  const db = await getDatabase();

  return await db.getAllAsync<{
    id: number;
    nombre: string;
    monto_objetivo: number;
    monto_acumulado: number;
    porcentaje: number;
    faltante: number;
  }>(
    `
    SELECT
      id,
      nombre,
      monto_objetivo,
      monto_acumulado,

      CASE
        WHEN monto_objetivo > 0
        THEN
          (
            monto_acumulado /
            monto_objetivo
          ) * 100

        ELSE 0
      END AS porcentaje,

      CASE
        WHEN
          monto_objetivo -
          monto_acumulado > 0

        THEN
          monto_objetivo -
          monto_acumulado

        ELSE 0
      END AS faltante

    FROM metas

    WHERE usuario_id = ?

    ORDER BY
      porcentaje DESC,
      nombre ASC
    `,
    usuarioId
  );
}