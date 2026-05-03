import { createIssue } from '../helpers'
import { parseCsvLike } from './csvLike'
import type { ValidationIssue } from '../types'

interface WaterInputParseResult {
  rows: Array<Record<string, unknown>>
  issues: ValidationIssue[]
}

function parseJsonRows(content: string): WaterInputParseResult {
  const parsed = JSON.parse(content)
  if (!Array.isArray(parsed)) {
    return {
      rows: [],
      issues: [createIssue('INVALID_FIELD_TYPE', 'JSON duhet të jetë një listë me rreshta tabularë.')],
    }
  }

  const rows: Array<Record<string, unknown>> = []
  const issues: ValidationIssue[] = []
  parsed.forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      issues.push(
        createIssue(
          'INVALID_FIELD_TYPE',
          `Rreshti ${index + 1} në JSON duhet të jetë objekt me kolona kyç-vlerë.`,
        ),
      )
      return
    }

    rows.push(item as Record<string, unknown>)
  })

  return { rows, issues }
}

export function parseWaterQualityInput(content: string, filePath: string): WaterInputParseResult {
  const lowerPath = filePath.toLowerCase()

  if (lowerPath.endsWith('.json')) {
    return parseJsonRows(content)
  }

  const parsed = parseCsvLike(content)
  return {
    rows: parsed.rows,
    issues: parsed.issues,
  }
}
