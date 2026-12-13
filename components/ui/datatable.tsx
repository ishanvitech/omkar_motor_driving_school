"use client";

import { useMemo, useRef, useState } from "react";
import { IconButton, Tooltip } from "@mui/material";
import { Pencil, Printer, Trash2 } from "lucide-react";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
  type MRT_PaginationState,
  type MRT_RowData,
  type MRT_TableOptions,
} from "material-react-table";
import { Input } from "@/components/ui/input";

export type DataTableColumn<T extends MRT_RowData> = MRT_ColumnDef<T>;

/** What a server-side table asks for: the search text and the page */
export interface DataTableQuery {
  search: string;
  pageIndex: number;
  pageSize: number;
}

export interface DataTableProps<T extends MRT_RowData> {
  /** Column definitions — keep the array reference stable (module constant or `useMemo`) */
  columns: DataTableColumn<T>[];
  /** Rows — keep the array reference stable between renders */
  data: T[];
  /** Heading shown above the table */
  title?: string;
  /** Show the search input that filters across all columns */
  enableSearch?: boolean;
  searchPlaceholder?: string;
  /** Adds an Edit icon to every row; called with that row */
  onEdit?: (row: T) => void;
  /** Adds a Print icon to every row; called with that row */
  onPrint?: (row: T) => void;
  /** Adds a Delete icon to every row; called with that row (confirm before deleting) */
  onDelete?: (row: T) => void;
  /** Names a row for the icons' tooltips and screen-reader labels, e.g. row => row.name */
  getRowLabel?: (row: T) => string;
  /** Shows skeleton rows while data is being fetched */
  isLoading?: boolean;
  /** Off by default: rows stay in the order they are given (pass true to allow column sorting) */
  enableSorting?: boolean;
  /**
   * Set to false to show every row on one page. Long lists then scroll inside the table
   * (sticky header) and only the visible rows are rendered, so thousands of rows stay fast.
   */
  enablePagination?: boolean;
  /** Rows per page when pagination is enabled */
  pageSize?: number;
  /** Page sizes offered at the bottom of the table */
  pageSizeOptions?: number[];
  /**
   * For lists too long to send whole: `data` is just the current page. Typing in the search or
   * changing the page calls `onQueryChange`; the page then fetches and passes the new rows and
   * `rowCount` (how many rows match in all). Searching goes back to the first page.
   */
  serverSide?: {
    rowCount: number;
    onQueryChange: (query: DataTableQuery) => void;
  };
  /** Height of the scrolling area when pagination is disabled */
  maxHeight?: string;
  /** Message shown when there are no rows or no search matches */
  emptyMessage?: string;
  tableAddlClass?: string;
  /** Long column headings wrap onto more lines instead of being cut off with "..." */
  wrapHeaders?: boolean;
  /** Escape hatch for any other material-react-table option; overrides the defaults above */
  tableOptions?: Partial<Omit<MRT_TableOptions<T>, "columns" | "data">>;
}

/** Below this many rows a plain table is fast enough; above it, only visible rows are rendered */
const VIRTUALIZE_AFTER_ROWS = 100;

const DataTable = <T extends MRT_RowData>({
  columns,
  data,
  title,
  enableSearch = true,
  searchPlaceholder = "Search...",
  onEdit,
  onPrint,
  onDelete,
  getRowLabel,
  isLoading = false,
  enableSorting = false,
  enablePagination = true,
  pageSize = 10,
  pageSizeOptions,
  serverSide,
  maxHeight = "70vh",
  emptyMessage = "No records found",
  tableAddlClass,
  wrapHeaders = false,
  tableOptions,
}: DataTableProps<T>) => {
  const [search, setSearch] = useState("");
  // Only held here for a server-side table; otherwise the table keeps its own page
  const [pagination, setPagination] = useState<MRT_PaginationState>({ pageIndex: 0, pageSize });

  // Latest handlers, so the Actions column doesn't have to be rebuilt when a page re-renders
  const handlers = useRef({ onEdit, onPrint, onDelete, getRowLabel });
  handlers.current = { onEdit, onPrint, onDelete, getRowLabel };

  function changeSearch(value: string) {
    setSearch(value);
    if (!serverSide) return;
    const firstPage = { ...pagination, pageIndex: 0 };
    setPagination(firstPage);
    serverSide.onQueryChange({ search: value, ...firstPage });
  }

  const changePage: MRT_TableOptions<T>["onPaginationChange"] = (updater) => {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    setPagination(next);
    serverSide?.onQueryChange({ search, ...next });
  };
  const hasEdit = Boolean(onEdit);
  const hasPrint = Boolean(onPrint);
  const hasDelete = Boolean(onDelete);

  const allColumns = useMemo<DataTableColumn<T>[]>(() => {
    if (!hasEdit && !hasPrint && !hasDelete) return columns;
    return [
      ...columns,
      {
        id: "actions",
        header: "Actions",
        size: 110,
        enableSorting: false,
        enableGlobalFilter: false,
        muiTableHeadCellProps: { align: "right" },
        muiTableBodyCellProps: { align: "right" },
        Cell: ({ row }) => {
          const { onEdit, onPrint, onDelete, getRowLabel } = handlers.current;
          const label = getRowLabel?.(row.original);
          return (
            <div className="flex justify-end gap-1">
              {onEdit && (
                <Tooltip title="Edit">
                  <IconButton
                    size="small"
                    sx={{ p: 0.5 }}
                    aria-label={label ? `Edit ${label}` : "Edit"}
                    onClick={() => onEdit(row.original)}
                  >
                    <Pencil className="size-4 text-primary" />
                  </IconButton>
                </Tooltip>
              )}
              {onPrint && (
                <Tooltip title="Print">
                  <IconButton
                    size="small"
                    sx={{ p: 0.5 }}
                    aria-label={label ? `Print ${label}` : "Print"}
                    onClick={() => onPrint(row.original)}
                  >
                    <Printer className="size-4 text-primary" />
                  </IconButton>
                </Tooltip>
              )}
              {onDelete && (
                <Tooltip title="Delete">
                  <IconButton
                    size="small"
                    sx={{ p: 0.5 }}
                    aria-label={label ? `Delete ${label}` : "Delete"}
                    onClick={() => onDelete(row.original)}
                  >
                    <Trash2 className="size-4 text-red-600" />
                  </IconButton>
                </Tooltip>
              )}
            </div>
          );
        },
      },
    ];
  }, [columns, hasEdit, hasPrint, hasDelete]);

  const table = useMaterialReactTable({
    columns: allColumns,
    data,
    // The toolbar below replaces MRT's built-in one so the search uses the shared input component
    enableTopToolbar: false,
    enableGlobalFilter: enableSearch,
    enableColumnActions: false,
    enableColumnFilters: false,
    enableSorting,
    enablePagination,
    enableBottomToolbar: enablePagination,
    onGlobalFilterChange: setSearch,
    // Compact rows; MRT also sizes virtualized rows from this
    initialState: { pagination: { pageIndex: 0, pageSize }, density: "compact" },
    // Without pages, render only the rows in view and scroll inside the table
    ...(!enablePagination && {
      enableRowVirtualization: data.length > VIRTUALIZE_AFTER_ROWS,
      enableStickyHeader: true,
      muiTableContainerProps: { sx: { maxHeight } },
    }),
    ...(pageSizeOptions && { muiPaginationProps: { rowsPerPageOptions: pageSizeOptions } }),
    // The server searches and pages; the table shows the rows it is given
    ...(serverSide && {
      manualPagination: true,
      manualFiltering: true,
      rowCount: serverSide.rowCount,
      onPaginationChange: changePage,
    }),
    localization: { noRecordsToDisplay: emptyMessage },
    muiTablePaperProps: {
      elevation: 0,
      sx: { border: "1px solid #e4e4e7", borderRadius: "12px", overflow: "hidden" },
    },
    muiTableHeadCellProps: {
      // Same side padding as the body cells, so headers line up with their columns
      sx: {
        backgroundColor: "#fafafa",
        fontWeight: 600,
        color: "#3f3f46",
        px: 2,
        ...(wrapHeaders && {
          verticalAlign: "top",
          "& .Mui-TableHeadCell-Content-Wrapper": { whiteSpace: "normal", overflow: "visible", textOverflow: "clip" },
        }),
      },
    },
    // 10px above and below the text: between MRT's compact and default row heights
    // 16px left and right (compact density alone gives 8px)
    muiTableBodyCellProps: { sx: { color: "#18181b", py: 1.25, px: 2 } },
    ...tableOptions,
    state: { globalFilter: search, isLoading, ...(serverSide && { pagination }), ...tableOptions?.state },
  });

  const hasToolbar = title || enableSearch;

  return (
    <div className={`data-table flex flex-col gap-4 ${tableAddlClass ?? ""}`}>
      {hasToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {title && <h2 className="text-lg font-semibold text-default">{title}</h2>}
          {enableSearch && (
            <Input
              type="search"
              size="sm"
              slotProps={{ htmlInput: { "aria-label": searchPlaceholder } }}
              placeholder={searchPlaceholder}
              value={search}
              className="sm:max-w-xs"
              onChange={(e) => changeSearch(e.target.value)}
            />
          )}
        </div>
      )}

      <MaterialReactTable table={table} />
    </div>
  );
};

export default DataTable;
