import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { ingestShorelineDataset, ingestWaterQualityDataset } from '../src/ingestion/pipeline'
import type { IngestionReport, IngestionResult, RejectedRow, ShorelineObservationRecord, WaterQualityRecord } from '../src/ingestion/types'

type DatasetMode = 'water' | 'shoreline' | 'all'

interface CliArgs {
  dataset: DatasetMode
  inputWater?: string
  inputShoreline?: string
  outDir: string
  stateFile: string
  force: boolean
}

interface StateEntry {
  key: string
  dataset: 'water' | 'shoreline'
  inputFile: string
  inputHash: string
  processedAt: string
  outputs: {
    cleanPath: string
    rejectedPath: string
    reportPath: string
  }
}

interface StateStore {
  entries: StateEntry[]
}

const DEFAULT_WATER_INPUT = 'data/ingestion/examples/water-quality-sample.csv'
const DEFAULT_SHORELINE_INPUT = 'data/ingestion/examples/shoreline-sample.geojson'

function parseCliArgs(argv: string[]): CliArgs {
  const params = new Map<string, string>()
  const flags = new Set<string>()

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (!arg.startsWith('--')) {
      continue
    }

    const next = argv[index + 1]
    if (next && !next.startsWith('--')) {
      params.set(arg, next)
      index += 1
      continue
    }

    flags.add(arg)
  }

  const dataset = (params.get('--dataset') ?? 'all') as DatasetMode
  if (dataset !== 'water' && dataset !== 'shoreline' && dataset !== 'all') {
    throw new Error(`--dataset duhet të jetë water, shoreline ose all. U mor: ${dataset}`)
  }

  return {
    dataset,
    inputWater: params.get('--input-water') ?? (dataset !== 'shoreline' ? DEFAULT_WATER_INPUT : undefined),
    inputShoreline:
      params.get('--input-shoreline') ?? (dataset !== 'water' ? DEFAULT_SHORELINE_INPUT : undefined),
    outDir: params.get('--out-dir') ?? 'data/ingestion/output',
    stateFile: params.get('--state-file') ?? 'data/ingestion/state/batches.json',
    force: flags.has('--force'),
  }
}

async function readState(stateFile: string): Promise<StateStore> {
  try {
    const content = await readFile(stateFile, 'utf8')
    const parsed = JSON.parse(content) as StateStore
    if (!Array.isArray(parsed.entries)) {
      return { entries: [] }
    }

    return parsed
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { entries: [] }
    }

    throw error
  }
}

async function writeState(stateFile: string, store: StateStore): Promise<void> {
  await mkdir(path.dirname(stateFile), { recursive: true })
  await writeFile(stateFile, `${JSON.stringify(store, null, 2)}\n`, 'utf8')
}

function createInputHash(content: string): string {
  return createHash('sha256').update(content).digest('hex')
}

function printRejectedRows<T>(rows: RejectedRow<T>[]): void {
  rows.forEach((row) => {
    row.reasons.forEach((reason) => {
      const fieldSegment = reason.field ? ` [field=${reason.field}]` : ''
      console.error(`  - row ${row.rowNumber} | ${reason.code}${fieldSegment}: ${reason.message}`)
    })
  })
}

async function writeOutputs(
  outDir: string,
  dataset: 'water' | 'shoreline',
  result: IngestionResult<WaterQualityRecord | ShorelineObservationRecord, Record<string, unknown>>,
  report: IngestionReport,
): Promise<StateEntry['outputs']> {
  const datasetDir = path.join(outDir, dataset)
  await mkdir(datasetDir, { recursive: true })

  const cleanPath = path.join(datasetDir, 'clean.json')
  const rejectedPath = path.join(datasetDir, 'rejected.json')
  const reportPath = path.join(datasetDir, 'report.json')

  await writeFile(cleanPath, `${JSON.stringify(result.cleanRows, null, 2)}\n`, 'utf8')
  await writeFile(rejectedPath, `${JSON.stringify(result.rejectedRows, null, 2)}\n`, 'utf8')
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')

  return { cleanPath, rejectedPath, reportPath }
}

function findExistingEntry(
  store: StateStore,
  dataset: 'water' | 'shoreline',
  inputFile: string,
  inputHash: string,
): StateEntry | undefined {
  return store.entries.find((entry) => entry.dataset === dataset && entry.inputFile === inputFile && entry.inputHash === inputHash)
}

async function runWaterIngestion(args: CliArgs, store: StateStore): Promise<void> {
  if (!args.inputWater) {
    throw new Error('Mungon --input-water për dataset water.')
  }

  const absoluteInput = path.resolve(args.inputWater)
  const content = await readFile(absoluteInput, 'utf8')
  const inputHash = createInputHash(content)
  const existing = findExistingEntry(store, 'water', absoluteInput, inputHash)

  if (existing && !args.force) {
    console.log(`[water] Skip: batch i njëjtë është importuar më parë (${existing.processedAt}).`)
    console.log(`[water] Report ekzistues: ${existing.outputs.reportPath}`)
    return
  }

  const { result, report } = ingestWaterQualityDataset(absoluteInput, inputHash, content)
  const outputs = await writeOutputs(args.outDir, 'water', result, report)
  printRejectedRows(result.rejectedRows)
  console.log(`[water] Total=${report.totalRows} | Valid=${report.validRows} | Rejected=${report.rejectedRows}`)

  const entry: StateEntry = {
    key: `water:${absoluteInput}:${inputHash}`,
    dataset: 'water',
    inputFile: absoluteInput,
    inputHash,
    processedAt: report.processedAt,
    outputs,
  }

  store.entries = store.entries.filter((item) => item.key !== entry.key)
  store.entries.push(entry)
}

async function runShorelineIngestion(args: CliArgs, store: StateStore): Promise<void> {
  if (!args.inputShoreline) {
    throw new Error('Mungon --input-shoreline për dataset shoreline.')
  }

  const absoluteInput = path.resolve(args.inputShoreline)
  const content = await readFile(absoluteInput, 'utf8')
  const inputHash = createInputHash(content)
  const existing = findExistingEntry(store, 'shoreline', absoluteInput, inputHash)

  if (existing && !args.force) {
    console.log(`[shoreline] Skip: batch i njëjtë është importuar më parë (${existing.processedAt}).`)
    console.log(`[shoreline] Report ekzistues: ${existing.outputs.reportPath}`)
    return
  }

  const { result, report } = ingestShorelineDataset(absoluteInput, inputHash, content)
  const outputs = await writeOutputs(args.outDir, 'shoreline', result, report)
  printRejectedRows(result.rejectedRows)
  console.log(`[shoreline] Total=${report.totalRows} | Valid=${report.validRows} | Rejected=${report.rejectedRows}`)

  const entry: StateEntry = {
    key: `shoreline:${absoluteInput}:${inputHash}`,
    dataset: 'shoreline',
    inputFile: absoluteInput,
    inputHash,
    processedAt: report.processedAt,
    outputs,
  }

  store.entries = store.entries.filter((item) => item.key !== entry.key)
  store.entries.push(entry)
}

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2))
  const stateFile = path.resolve(args.stateFile)
  const outDir = path.resolve(args.outDir)
  const store = await readState(stateFile)

  const runArgs: CliArgs = {
    ...args,
    stateFile,
    outDir,
  }

  if (runArgs.dataset === 'water' || runArgs.dataset === 'all') {
    await runWaterIngestion(runArgs, store)
  }
  if (runArgs.dataset === 'shoreline' || runArgs.dataset === 'all') {
    await runShorelineIngestion(runArgs, store)
  }

  await writeState(stateFile, store)
}

main().catch((error) => {
  console.error(`[ingestion] Dështim: ${(error as Error).message}`)
  process.exitCode = 1
})
