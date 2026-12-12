/**
 * Test-side live Session creation for the 0.3.0-alpha.1 Session API.
 *
 * Alpha.4 removed `ctx.sessions.create`. The supported synchronous test path is
 * array-backed SessionData handed to `ctx.sessions.prepare`, followed by the
 * fiber-owned enter/announce pair (B-SESSION-RESEARCH R6). Array data binds the
 * `sessionData` service that creates it (guide session-data-service-binding), so
 * the calling context must mount a provider first and the service is passed here.
 * @module dsh-param-repair/test/create-session
 */

import { buildSessionHeader, checkSessionLog, SessionId } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'

let counter = 0

/**
 * Create and publish a live Session on the alpha.4 API.
 * @param {import('@deepseek-ai/cordis').Context} ctx - context that owns the SessionStore.
 * @param {string} [id] - explicit session id; omitted generates a per-process id.
 * @returns {import('@deepseek-ai/dsh-session').Session} the entered Session.
 */
export function createSession(ctx, id) {
  const sessionId = SessionId(id ?? `dsh-param-repair-test-${++counter}`)
  const sessionData = ctx.get('sessionData')
  if (sessionData === undefined) throw new Error('createSession requires the sessionData service (mount PersistedSessionDataService first)')
  const data = new ArraySessionData(checkSessionLog(sessionId, buildSessionHeader(sessionId), undefined, undefined, 'snapshot'), sessionData)
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'test: createSession')
  return session
}
