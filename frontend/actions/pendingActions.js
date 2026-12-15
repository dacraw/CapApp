export const START_PENDING = "START_PENDING";
export const STOP_PENDING = "STOP_PENDING";

// Marks `key` as pending in state.loading.pending until `request` settles, so the
// control that started it can show a spinner. Pass the promise returned *after*
// the success/error handlers, so the result is in the store before pending clears.
export const trackPending = (dispatch, key, request) => {
  dispatch({ type: START_PENDING, key });
  // jQuery promise: .always runs on success and failure (jQuery 1 has no .finally)
  return request.always(() => dispatch({ type: STOP_PENDING, key }));
};
