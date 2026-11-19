import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

type ReportSummary = {
  saldoDisponible: number;
  totalGastos: number;
  totalAhorrado: number;
  objetivoAhorro: number;
  porcentajeAhorro: number;
  movimientos: number;
  totalCuentas: number;
};

type ReportStatistics = {
  totalGastos: number;
  gastoPromedio: number;
  gastoMayor: number;
  movimientos: number;

  categoriaPrincipal: string;
  categoriaPrincipalColor: string | null;
  categoriaPrincipalTotal: number;

  cuentaMasUtilizada: string;
  cuentaMasUtilizadaTipo: string;
  cuentaMasUtilizadaMovimientos: number;
  cuentaMasUtilizadaTotal: number;
};

type CategoryExpense = {
  categoria_id: number | null;
  categoria: string;
  color: string | null;
  total: number;
  movimientos: number;
  porcentaje: number;
};

type AccountReport = {
  id: number;
  nombre: string;
  tipo: string;
  saldo_inicial: number;
  saldo_actual: number;
  color: string | null;
};

type GoalReport = {
  id: number;
  nombre: string;
  monto_objetivo: number;
  monto_acumulado: number;
  porcentaje: number;
  faltante: number;
};

type HistoryItem = {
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
};

type UserReport = {
  nombre: string;
  correo: string;
};

type ExportReportParams = {
  user: UserReport;

  periodLabel: string;

  summary: ReportSummary;

  statistics: ReportStatistics;

  categories: CategoryExpense[];

  accounts: AccountReport[];

  goals: GoalReport[];

  history: HistoryItem[];
};

/* =========================================================
   EXPORTAR REPORTE
   ========================================================= */

export async function exportFinancialReportPDF({
  user,
  periodLabel,
  summary,
  statistics,
  categories,
  accounts,
  goals,
  history,
}: ExportReportParams) {
  const html = buildReportHtml({
    user,
    periodLabel,
    summary,
    statistics,
    categories,
    accounts,
    goals,
    history,
  });

  const { uri } =
    await Print.printToFileAsync({
      html,
    });

  const sharingAvailable =
    await Sharing.isAvailableAsync();

  if (!sharingAvailable) {
    throw new Error(
      'La opción para compartir archivos no está disponible en este dispositivo.'
    );
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',

    UTI: 'com.adobe.pdf',

    dialogTitle:
      'Compartir reporte financiero de STASH',
  });

  return uri;
}

/* =========================================================
   CREAR HTML DEL REPORTE
   ========================================================= */

function buildReportHtml({
  user,
  periodLabel,
  summary,
  statistics,
  categories,
  accounts,
  goals,
  history,
}: ExportReportParams) {
  const generatedDate =
    formatGeneratedDate(
      new Date()
    );

  const categoryRows =
    categories.length > 0
      ? categories
          .map(
            (item) => `
              <tr>
                <td>
                  ${escapeHtml(
                    item.categoria
                  )}
                </td>

                <td>
                  ${item.movimientos}
                </td>

                <td>
                  ${item.porcentaje.toFixed(
                    1
                  )}%
                </td>

                <td class="money">
                  ${formatMoney(
                    item.total
                  )}
                </td>
              </tr>
            `
          )
          .join('')
      : emptyTableRow(
          4,
          'No hay gastos registrados en este periodo.'
        );

  const accountRows =
    accounts.length > 0
      ? accounts
          .map(
            (account) => `
              <tr>
                <td>
                  ${escapeHtml(
                    account.nombre
                  )}
                </td>

                <td>
                  ${escapeHtml(
                    account.tipo
                  )}
                </td>

                <td class="money">
                  ${formatMoney(
                    account.saldo_inicial
                  )}
                </td>

                <td class="money">
                  ${formatMoney(
                    account.saldo_actual
                  )}
                </td>
              </tr>
            `
          )
          .join('')
      : emptyTableRow(
          4,
          'No hay cuentas registradas.'
        );

  const goalsRows =
    goals.length > 0
      ? goals
          .map(
            (goal) => `
              <tr>
                <td>
                  ${escapeHtml(
                    goal.nombre
                  )}
                </td>

                <td class="money">
                  ${formatMoney(
                    goal.monto_acumulado
                  )}
                </td>

                <td class="money">
                  ${formatMoney(
                    goal.monto_objetivo
                  )}
                </td>

                <td>
                  ${goal.porcentaje.toFixed(
                    1
                  )}%
                </td>

                <td class="money">
                  ${formatMoney(
                    goal.faltante
                  )}
                </td>
              </tr>
            `
          )
          .join('')
      : emptyTableRow(
          5,
          'No hay metas de ahorro registradas.'
        );

  const historyRows =
    history.length > 0
      ? history
          .map(
            (item) => `
              <tr>
                <td>
                  ${formatDate(
                    item.fecha
                  )}
                </td>

                <td>
                  ${escapeHtml(
                    item.categoria
                  )}
                </td>

                <td>
                  ${escapeHtml(
                    item.cuenta
                  )}
                </td>

                <td>
                  ${
                    item.nota
                      ? escapeHtml(
                          item.nota
                        )
                      : '-'
                  }
                </td>

                <td class="money expense">
                  -${formatMoney(
                    item.monto
                  )}
                </td>
              </tr>
            `
          )
          .join('')
      : emptyTableRow(
          5,
          'No hay movimientos registrados en este periodo.'
        );

  return `
<!DOCTYPE html>

<html lang="es">

<head>

  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <style>

    @page {
      margin: 28px;
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family:
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        Arial,
        sans-serif;

      color: #2F2F2F;

      margin: 0;

      background: #FFFFFF;

      font-size: 12px;

      line-height: 1.4;
    }

    .header {
      background: #F8C8DB;

      border-radius: 16px;

      padding: 24px;

      margin-bottom: 20px;
    }

    .brand {
      font-size: 28px;

      font-weight: 700;

      margin: 0;

      color: #B63F70;
    }

    .report-title {
      font-size: 18px;

      font-weight: 600;

      margin-top: 5px;
    }

    .subtitle {
      margin-top: 4px;

      color: #555555;
    }

    .user-info {
      margin-top: 14px;

      font-size: 11px;

      color: #555555;
    }

    .section {
      margin-top: 22px;

      page-break-inside:
        avoid;
    }

    h2 {
      font-size: 16px;

      margin: 0 0 10px 0;

      color: #2F2F2F;

      border-bottom:
        2px solid #F3D7E2;

      padding-bottom: 6px;
    }

    .cards {
      display: flex;

      gap: 10px;

      flex-wrap: wrap;
    }

    .card {
      flex: 1;

      min-width: 145px;

      background: #F8F8F8;

      border-radius: 12px;

      padding: 13px;

      border:
        1px solid #EEEEEE;
    }

    .card-label {
      font-size: 10px;

      color: #777777;

      margin-bottom: 5px;
    }

    .card-value {
      font-size: 18px;

      font-weight: 700;
    }

    .pink {
      background: #FDEAF1;
    }

    .green {
      background: #E7F4E7;
    }

    .purple {
      background: #EEE6F8;
    }

    .yellow {
      background: #FAF2D8;
    }

    .stats {
      border:
        1px solid #EEEEEE;

      border-radius: 12px;

      overflow: hidden;
    }

    .stat-row {
      display: flex;

      justify-content:
        space-between;

      padding: 10px 12px;

      border-bottom:
        1px solid #EEEEEE;
    }

    .stat-row:last-child {
      border-bottom: none;
    }

    .stat-label {
      color: #666666;
    }

    .stat-value {
      font-weight: 600;

      text-align: right;
    }

    table {
      width: 100%;

      border-collapse:
        collapse;

      margin-top: 5px;

      font-size: 10px;
    }

    th {
      text-align: left;

      background: #F7F7F7;

      padding: 8px;

      border-bottom:
        1px solid #DDDDDD;
    }

    td {
      padding: 8px;

      border-bottom:
        1px solid #EEEEEE;

      vertical-align: top;
    }

    .money {
      text-align: right;

      white-space: nowrap;
    }

    .expense {
      color: #C84D67;

      font-weight: 600;
    }

    .empty {
      text-align: center;

      color: #888888;

      padding: 18px;
    }

    .progress {
      margin-top: 10px;

      height: 9px;

      border-radius: 10px;

      background: #F2E1E8;

      overflow: hidden;
    }

    .progress-inner {
      height: 100%;

      background: #E96A9D;

      width: ${Math.min(
        Math.max(
          summary.porcentajeAhorro,
          0
        ),
        100
      )}%;

      border-radius: 10px;
    }

    .footer {
      margin-top: 30px;

      padding-top: 12px;

      border-top:
        1px solid #EEEEEE;

      text-align: center;

      color: #999999;

      font-size: 9px;
    }

  </style>

</head>

<body>

  <div class="header">

    <div class="brand">
      STASH
    </div>

    <div class="report-title">
      Reporte financiero
    </div>

    <div class="subtitle">
      ${escapeHtml(
        periodLabel
      )}
    </div>

    <div class="user-info">

      <strong>Usuario:</strong>
      ${escapeHtml(
        user.nombre
      )}

      <br />

      <strong>Correo:</strong>
      ${escapeHtml(
        user.correo
      )}

      <br />

      <strong>Generado:</strong>
      ${generatedDate}

    </div>

  </div>

  <div class="section">

    <h2>
      Resumen financiero
    </h2>

    <div class="cards">

      <div class="card green">

        <div class="card-label">
          Saldo disponible
        </div>

        <div class="card-value">
          ${formatMoney(
            summary.saldoDisponible
          )}
        </div>

      </div>

      <div class="card pink">

        <div class="card-label">
          Gastos
        </div>

        <div class="card-value">
          ${formatMoney(
            summary.totalGastos
          )}
        </div>

      </div>

      <div class="card purple">

        <div class="card-label">
          Ahorrado
        </div>

        <div class="card-value">
          ${formatMoney(
            summary.totalAhorrado
          )}
        </div>

      </div>

      <div class="card yellow">

        <div class="card-label">
          Movimientos
        </div>

        <div class="card-value">
          ${summary.movimientos}
        </div>

      </div>

    </div>

  </div>

  <div class="section">

    <h2>
      Progreso de ahorro
    </h2>

    <div>

      ${formatMoney(
        summary.totalAhorrado
      )}

      de

      ${formatMoney(
        summary.objetivoAhorro
      )}

      (${summary.porcentajeAhorro.toFixed(
        1
      )}%)

    </div>

    <div class="progress">

      <div
        class="progress-inner"
      ></div>

    </div>

  </div>

  <div class="section">

    <h2>
      Estadísticas
    </h2>

    <div class="stats">

      ${statRow(
        'Gasto promedio',
        formatMoney(
          statistics.gastoPromedio
        )
      )}

      ${statRow(
        'Gasto más alto',
        formatMoney(
          statistics.gastoMayor
        )
      )}

      ${statRow(
        'Categoría principal',
        statistics.categoriaPrincipal
      )}

      ${statRow(
        'Gastado en la categoría principal',
        formatMoney(
          statistics.categoriaPrincipalTotal
        )
      )}

      ${statRow(
        'Cuenta más utilizada',
        statistics.cuentaMasUtilizada
      )}

      ${statRow(
        'Movimientos con esa cuenta',
        String(
          statistics.cuentaMasUtilizadaMovimientos
        )
      )}

    </div>

  </div>

  <div class="section">

    <h2>
      Gastos por categoría
    </h2>

    <table>

      <thead>

        <tr>

          <th>
            Categoría
          </th>

          <th>
            Movimientos
          </th>

          <th>
            Porcentaje
          </th>

          <th class="money">
            Total
          </th>

        </tr>

      </thead>

      <tbody>

        ${categoryRows}

      </tbody>

    </table>

  </div>

  <div class="section">

    <h2>
      Cuentas
    </h2>

    <table>

      <thead>

        <tr>

          <th>
            Cuenta
          </th>

          <th>
            Tipo
          </th>

          <th class="money">
            Saldo inicial
          </th>

          <th class="money">
            Saldo actual
          </th>

        </tr>

      </thead>

      <tbody>

        ${accountRows}

      </tbody>

    </table>

  </div>

  <div class="section">

    <h2>
      Metas de ahorro
    </h2>

    <table>

      <thead>

        <tr>

          <th>
            Meta
          </th>

          <th class="money">
            Ahorrado
          </th>

          <th class="money">
            Objetivo
          </th>

          <th>
            Avance
          </th>

          <th class="money">
            Faltante
          </th>

        </tr>

      </thead>

      <tbody>

        ${goalsRows}

      </tbody>

    </table>

  </div>

  <div class="section">

    <h2>
      Historial de movimientos
    </h2>

    <table>

      <thead>

        <tr>

          <th>
            Fecha
          </th>

          <th>
            Categoría
          </th>

          <th>
            Cuenta
          </th>

          <th>
            Nota
          </th>

          <th class="money">
            Monto
          </th>

        </tr>

      </thead>

      <tbody>

        ${historyRows}

      </tbody>

    </table>

  </div>

  <div class="footer">

    Reporte generado por
    STASH: Aplicación móvil
    multiplataforma para la
    gestión de finanzas
    personales.

  </div>

</body>

</html>
  `;
}

/* =========================================================
   UTILIDADES
   ========================================================= */

function formatMoney(
  value: number
) {
  return `$${Number(
    value || 0
  ).toLocaleString(
    'es-MX',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

function formatDate(
  value: string
) {
  if (!value) {
    return '';
  }

  const parts =
    value.split('-');

  if (
    parts.length !== 3
  ) {
    return value;
  }

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatGeneratedDate(
  date: Date
) {
  return date.toLocaleString(
    'es-MX',
    {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );
}

function escapeHtml(
  value: string
) {
  return String(
    value ?? ''
  )
    .replace(
      /&/g,
      '&amp;'
    )
    .replace(
      /</g,
      '&lt;'
    )
    .replace(
      />/g,
      '&gt;'
    )
    .replace(
      /"/g,
      '&quot;'
    )
    .replace(
      /'/g,
      '&#039;'
    );
}

function statRow(
  label: string,
  value: string
) {
  return `
    <div class="stat-row">

      <div class="stat-label">
        ${escapeHtml(label)}
      </div>

      <div class="stat-value">
        ${escapeHtml(value)}
      </div>

    </div>
  `;
}

function emptyTableRow(
  columns: number,
  message: string
) {
  return `
    <tr>

      <td
        colspan="${columns}"
        class="empty"
      >
        ${escapeHtml(message)}
      </td>

    </tr>
  `;
}