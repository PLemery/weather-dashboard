import { createProfile } from '../../../src/lib/db'
import { generateSyncCode } from '../../../src/lib/syncCode'

export async function POST() {
  // 40-bit codes almost never collide; retry a couple of times just in case.
  for (let attempt = 0; attempt < 3; attempt++) {
    const code = generateSyncCode()
    if (await createProfile(code)) return Response.json({ code }, { status: 201 })
  }
  return Response.json({ error: 'Could not create a profile' }, { status: 500 })
}
