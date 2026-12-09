import { neon, type NeonQueryFunction } from '@neondatabase/serverless'
import type { City } from '../types/weather'

let client: NeonQueryFunction<false, false> | null = null

function sql(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    client = neon(url)
  }
  return client
}

/** Inserts a profile; false if the code is already taken. */
export async function createProfile(code: string): Promise<boolean> {
  const rows = await sql()`INSERT INTO profiles (code) VALUES (${code}) ON CONFLICT DO NOTHING RETURNING code`
  return rows.length === 1
}

/** The profile's cities in saved order, or null if the profile doesn't exist. */
export async function getFavorites(code: string): Promise<City[] | null> {
  const db = sql()
  const [profile, rows] = await db.transaction([
    db`SELECT 1 FROM profiles WHERE code = ${code}`,
    db`SELECT city FROM favorites WHERE code = ${code} ORDER BY position`,
  ])
  if (profile.length === 0) return null
  return rows.map((row) => row.city as City)
}

/** Replaces the whole list atomically; false if the profile doesn't exist. */
export async function replaceFavorites(code: string, cities: City[]): Promise<boolean> {
  const db = sql()
  const [profile] = await db.transaction([
    db`SELECT 1 FROM profiles WHERE code = ${code} FOR UPDATE`,
    db`DELETE FROM favorites WHERE code = ${code}`,
    db`INSERT INTO favorites (code, position, city)
       SELECT p.code, t.ord - 1, t.elem
       FROM profiles p, jsonb_array_elements(${JSON.stringify(cities)}::jsonb) WITH ORDINALITY AS t(elem, ord)
       WHERE p.code = ${code}`,
  ])
  return profile.length === 1
}
