import React, { useState, useMemo } from 'react';
import {
  TableContainer, Table as MuiTable, TableHead, TableRow, TableCell, TableBody, Paper,
  TablePagination, TextField, Box
} from '@mui/material';

export interface Column<T> {
  header: string;
  accessor: keyof T;
  filterable?: boolean;  // si cette colonne peut être filtrée
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  actions?: (row: T) => React.ReactNode;
  sortColumn?: keyof T | null;
  sortAsc?: boolean;
  onSort?: (col: keyof T) => void;
  pageSizeOptions?: number[];
  initialPageSize?: number;
}

function Table<T>({
  columns,
  data,
  actions,
  sortColumn,
  sortAsc,
  onSort,
  pageSizeOptions = [5, 10, 25],
  initialPageSize = 10,
}: TableProps<T>) {
  // Pagination
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Filtrage - on filtre seulement la première colonne filtrable trouvée pour l'exemple
  const filterColumn = columns.find(c => c.filterable)?.accessor;
  const [filterText, setFilterText] = useState('');

  // Données filtrées
  const filteredData = useMemo(() => {
    if (!filterColumn || !filterText.trim()) return data;
    return data.filter(item => {
      const value = item[filterColumn];
      if (value == null) return false;
      return String(value).toLowerCase().includes(filterText.toLowerCase());
    });
  }, [data, filterColumn, filterText]);

  // Données triées
  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortColumn, sortAsc]);

  // Pagination sur données triées+filtrées
  const paginatedData = useMemo(() => {
    const start = page * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page, pageSize]);

  // Handlers
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangePageSize = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Paper>
      {filterColumn && (
        <Box p={2}>
          <TextField
            label={`Filtrer par ${columns.find(c => c.accessor === filterColumn)?.header}`}
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            variant="outlined"
            size="small"
            fullWidth
          />
        </Box>
      )}
      <TableContainer>
        <MuiTable>
          <TableHead>
            <TableRow>
              {columns.map(col => (
                <TableCell
                  key={String(col.accessor)}
                  onClick={() => onSort?.(col.accessor)}
                  style={{ cursor: onSort ? 'pointer' : 'default', userSelect: 'none' }}
                >
                  {col.header}
                  {sortColumn === col.accessor && (sortAsc ? ' 🔼' : ' 🔽')}
                </TableCell>
              ))}
              {actions && <TableCell>Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, idx) => (
              <TableRow key={idx}>
                {columns.map(col => (
                  <TableCell key={String(col.accessor)}>
                    {String(row[col.accessor])}
                  </TableCell>
                ))}
                {actions && <TableCell>{actions(row)}</TableCell>}
              </TableRow>
            ))}
            {paginatedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + (actions ? 1 : 0)} align="center">
                  Aucun résultat
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </MuiTable>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={pageSizeOptions}
        component="div"
        count={sortedData.length}
        rowsPerPage={pageSize}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangePageSize}
      />
    </Paper>
  );
}

export default Table;
