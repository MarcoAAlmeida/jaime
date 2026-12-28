/** A drawing or picture is in one of three states; 'all' shows every one. */
export type StudioState = 'all' | 'waiting' | 'accept' | 'reject'
/** Feedback is apart from the state: an accepted picture can have some too. */
export type StudioFeedback = 'any' | 'with' | 'without'

export const fitsFeedback = (feedback: StudioFeedback, has: boolean): boolean => feedback === 'any' || (feedback === 'with') === has

/** What can be cleared from runs: rejected pictures, tries passed over, or the whole run. */
export type StudioClearingAction = 'rejected' | 'unchosen' | 'all'
