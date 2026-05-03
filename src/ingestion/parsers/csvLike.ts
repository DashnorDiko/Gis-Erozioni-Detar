import { createIssue } from '../helpers'
import type { ValidationIssue } from '../types'

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const next = line[index + 1]

    if (char === '"' && inQuotes && next === '"') {
      current += '"'
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === delimiter && !inQuotes) {
      cells.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  cells.push(current.trim())
  return cells
}

function detectDelimiter(headerLine: string): ',' | ';' | '\t' {
  const candidates: Array<',' | ';' | '\t'> = [',', ';', '\t']
  let selected: ',' | ';' | '\t' = ','
  let bestCount = -1

  for (const candidate of candidates) {
    const count = headerLine.split(candidate).length
    if (count > bestCount) {
      bestCount = count
      selected = candidate
    }
  }

  return selected
}

export interface CsvParseResult {
  rows: Array<Record<string, string>>
  issues: ValidationIssue[]
}

export function parseCsvLike(content: string): CsvParseResult {
  const issues: ValidationIssue[] = []
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  if (lines.length === 0) {
    issues.push(createIssue('INVALID_FIELD_TYPE', 'Skedari është bosh dhe nuk ka rreshta për import.'))
    return { rows: [], issues }
  }

  const delimiter = detectDelimiter(lines[0])
  const headers = splitCsvLine(lines[0], delimiter).map((header) => header.trim())
  if (headers.length === 0 || headers.every((header) => header.length === 0)) {
    issues.push(createIssue('INVALID_FIELD_TYPE', 'Header i skedarit CSV mungon ose është i pavlefshëm.'))
    return { rows: [], issues }
  }

  const rows: Array<Record<string, string>> = []
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const cells = splitCsvLine(lines[lineIndex], delimiter)
    const row: Record<string, string> = {}

    for (let headerIndex = 0; headerIndex < headers.length; headerIndex += 1) {
      row[headers[headerIndex]] = (cells[headerIndex] ?? '').trim()
    }

    rows.push(row)
  }

  return { rows, issues }
}
