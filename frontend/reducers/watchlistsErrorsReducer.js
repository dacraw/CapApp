import {RECEIVE_WATCHLIST_ERRORS, RECEIVE_SINGLE_WATCHLIST, CLEAR_WATCHLIST_ERRORS} from '../actions/watchlistActions'
import merge from "lodash/merge";

const _null = {};

export default (state = {}, action) => {
    Object.freeze(state);
    switch (action.type) {
        case RECEIVE_WATCHLIST_ERRORS:
            return merge({}, action.errors)
        case RECEIVE_SINGLE_WATCHLIST:
            return _null
        case CLEAR_WATCHLIST_ERRORS:
            return _null
        default:
            return state
    }
};