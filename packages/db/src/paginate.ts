import { and, lt, type AnyColumn, type SQL } from "drizzle-orm"

type PaginationQuery = { cursor?: string; limit: number }

export const options = (
  { cursor, limit }: PaginationQuery,
  config: { where: SQL; orderBy: SQL[]; cursorColumn: AnyColumn },
) => ({
  where: and(
    config.where,
    cursor ? lt(config.cursorColumn, cursor) : undefined,
  ),
  orderBy: config.orderBy,
  limit: limit + 1,
})

export const format = <Row extends { id: string }, Item>(
  rows: Row[],
  limit: number,
  map: (row: Row) => Item,
) => {
  const hasMore = rows.length > limit
  const page = rows.slice(0, limit)
  return {
    data: page.map(map),
    hasMore,
    nextCursor: hasMore ? page.at(-1)!.id : null,
  }
}
