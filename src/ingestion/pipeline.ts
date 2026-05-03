import { parseShorelineInput } from './parsers/shorelineInput'
import { parseWaterQualityInput } from './parsers/waterQualityInput'
import { validateShorelineRow } from './validation/shorelineValidation'
import { validateWaterQualityRow } from './validation/waterQualityValidation'
import type {
  IngestionReasonCode,
  IngestionReport,
  IngestionResult,
  RejectedRow,
  ShorelineObservationRecord,
  ValidationContext,
  ValidationIssue,
  WaterQualityRecord,
} from './types'

function buildContext(): ValidationContext {
  return {
    seenEntityKeys: new Set<string>(),
    seenRowFingerprints: new Set<string>(),
  }
}

function countReasons(reasonCounts: Partial<Record<IngestionReasonCode, number>>, issues: ValidationIssue[]): void {
  issues.forEach((issue) => {
    reasonCounts[issue.code] = (reasonCounts[issue.code] ?? 0) + 1
  })
}

export function ingestWaterQualityDataset(
  inputFile: string,
  inputHash: string,
  content: string,
): { result: IngestionResult<WaterQualityRecord, Record<string, unknown>>; report: IngestionReport } {
  const parsed = parseWaterQualityInput(content, inputFile)
  const context = buildContext()
  const cleanRows: WaterQualityRecord[] = []
  const rejectedRows: RejectedRow<Record<string, unknown>>[] = []
  const reasonCodeCounts: Partial<Record<IngestionReasonCode, number>> = {}

  parsed.issues.forEach((issue) => {
    countReasons(reasonCodeCounts, [issue])
  })

  parsed.rows.forEach((rawRow, index) => {
    const outcome = validateWaterQualityRow(rawRow, context)
    if (outcome.cleanRecord) {
      cleanRows.push(outcome.cleanRecord)
      return
    }

    rejectedRows.push({
      rowNumber: index + 2,
      raw: rawRow,
      reasons: outcome.issues,
    })
    countReasons(reasonCodeCounts, outcome.issues)
  })

  const processedAt = new Date().toISOString()
  const duplicateCount = (reasonCodeCounts.DUPLICATE_ROW ?? 0) + (reasonCodeCounts.DUPLICATE_ENTITY ?? 0)

  return {
    result: {
      dataset: 'water',
      processedAt,
      cleanRows,
      rejectedRows,
    },
    report: {
      dataset: 'water',
      inputFile,
      inputHash,
      processedAt,
      totalRows: parsed.rows.length,
      validRows: cleanRows.length,
      rejectedRows: rejectedRows.length,
      skippedAsDuplicateRows: duplicateCount,
      reasonCodeCounts,
    },
  }
}

export function ingestShorelineDataset(
  inputFile: string,
  inputHash: string,
  content: string,
): { result: IngestionResult<ShorelineObservationRecord, Record<string, unknown>>; report: IngestionReport } {
  const parsed = parseShorelineInput(content)
  const context = buildContext()
  const cleanRows: ShorelineObservationRecord[] = []
  const rejectedRows: RejectedRow<Record<string, unknown>>[] = []
  const reasonCodeCounts: Partial<Record<IngestionReasonCode, number>> = {}

  parsed.issues.forEach((issue) => {
    countReasons(reasonCodeCounts, [issue])
  })

  parsed.rows.forEach((rawRow, index) => {
    const outcome = validateShorelineRow(rawRow, context)
    if (outcome.cleanRecord) {
      cleanRows.push(outcome.cleanRecord)
      return
    }

    rejectedRows.push({
      rowNumber: index + 1,
      raw: rawRow,
      reasons: outcome.issues,
    })
    countReasons(reasonCodeCounts, outcome.issues)
  })

  const processedAt = new Date().toISOString()
  const duplicateCount = (reasonCodeCounts.DUPLICATE_ROW ?? 0) + (reasonCodeCounts.DUPLICATE_ENTITY ?? 0)

  return {
    result: {
      dataset: 'shoreline',
      processedAt,
      cleanRows,
      rejectedRows,
    },
    report: {
      dataset: 'shoreline',
      inputFile,
      inputHash,
      processedAt,
      totalRows: parsed.rows.length,
      validRows: cleanRows.length,
      rejectedRows: rejectedRows.length,
      skippedAsDuplicateRows: duplicateCount,
      reasonCodeCounts,
    },
  }
}
