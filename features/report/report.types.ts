/** A column of a report, for the page's table and every download. `width` is a share of the page width (they add up to 100). */
export interface ReportColumn<Row> {
  key: Extract<keyof Row, string>
  header: string
  width: number
}

/** A report's rows; `total` is set for the reports that add up an amount */
export interface ReportResult<Row> {
  rows: Row[]
  total?: number
}
