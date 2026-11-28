/** Session reads started before a change must resolve the state after that change.
 * This protects both the in-memory user and loaders using the returned state.
 */
export function createSessionCoordinator<State>(readSource: () => Promise<State>, adopt: (state: State) => void) {
  let revision = 0
  let request: { revision: number; promise: Promise<State> } | null = null
  let changes: Promise<void> | null = null

  function read(): Promise<State> {
    if (changes) return changes.then(read)
    if (request?.revision === revision) return request.promise
    const startedAt = revision
    const promise = (async () => {
      try {
        const state = await readSource()
        if (startedAt !== revision) return read()
        adopt(state)
        return state
      } catch (error) {
        if (startedAt !== revision) return read()
        throw error
      }
    })()
    request = { revision: startedAt, promise }
    void promise.then(() => { if (request?.promise === promise) request = null }, () => { if (request?.promise === promise) request = null })
    return promise
  }

  function change<Result>(operation: () => Promise<Result>): Promise<Result> {
    revision++
    const result = (changes || Promise.resolve()).then(operation)
    const settled = result.then(() => {}, () => {})
    changes = settled
    void settled.then(() => { if (changes === settled) changes = null })
    return result
  }

  return { read, change, invalidate: () => { revision++ } }
}
