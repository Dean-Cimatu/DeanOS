import { useSystemStore, type Profile } from '../store/systemStore'

/** The logged-in profile; Guest's look is the default. */
export function useProfile(): Profile {
  return useSystemStore(s => s.profile) ?? 'guest'
}

/** The Unix user name shown for a profile (prompts, menus, paths). */
export const userName = (profile: Profile | null): string => profile === 'dean' ? 'dean' : 'guest'

/** userName for the logged-in profile. */
export function useUserName(): string {
  return userName(useSystemStore(s => s.profile))
}

/** userName outside React (terminal commands); profiles only change across a log in. */
export const currentUserName = (): string => userName(useSystemStore.getState().profile)
