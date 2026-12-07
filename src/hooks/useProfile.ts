import { useSystemStore, type Profile } from '../store/systemStore'

/** The logged-in profile; Guest's look is the default. */
export function useProfile(): Profile {
  return useSystemStore(s => s.profile) ?? 'guest'
}
