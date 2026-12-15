import {
  START_LOADING_STOCK,
  RECEIVE_STOCK,
  RECEIVE_STOCK_ERRORS,
  START_LOADING_STOCKS,
  RECEIVE_STOCKS,
  RECEIVE_STOCKS_ERRORS,
} from "../actions/stock_actions";
import {
  START_LOADING_NEWS,
  RECEIVE_NEWS,
  RECEIVE_NEWS_ERRORS,
} from "../actions/newsActions";
import {
  START_LOADING_WATCHLIST,
  RECEIVE_ALL_WATCHLISTS,
  RECEIVE_WATCHLIST_ERRORS,
} from "../actions/watchlistActions";
import {
  START_LOADING_PORTFOLIOS,
  RECEIVE_PORTFOLIOS,
  RECEIVE_PORTFOLIO_ERRORS,
} from "../actions/portfolio_actions";
import { START_PENDING, STOP_PENDING } from "../actions/pendingActions";
import { LOGOUT_CURRENT_USER } from "../actions/session_actions";

// The *Loader flags track page data being fetched (shown as skeletons). They're
// undefined until the first fetch starts, so `!== false` means "not loaded yet".
// `pending` tracks user actions in flight (shown as button spinners), by key.
const _nullState = { pending: {} };

export default (state = _nullState, action) => {
  Object.freeze(state);
  switch (action.type) {
    case START_LOADING_STOCK:
    case RECEIVE_STOCK:
      return { ...state, failedStock: null };
    case RECEIVE_STOCK_ERRORS:
      return { ...state, failedStock: action.symbol };
    case START_LOADING_STOCKS:
      return { ...state, stocksLoader: true };
    case RECEIVE_STOCKS:
      return { ...state, stocksLoader: false, stocksLoaded: true };
    case RECEIVE_STOCKS_ERRORS:
      return { ...state, stocksLoader: false };
    case START_LOADING_NEWS:
      return { ...state, newsLoader: true };
    case RECEIVE_NEWS:
    case RECEIVE_NEWS_ERRORS:
      return { ...state, newsLoader: false };
    case START_LOADING_WATCHLIST:
      return { ...state, watchlistLoader: true };
    case RECEIVE_ALL_WATCHLISTS:
    case RECEIVE_WATCHLIST_ERRORS:
      return { ...state, watchlistLoader: false };
    case START_LOADING_PORTFOLIOS:
      return { ...state, portfolioLoader: true };
    case RECEIVE_PORTFOLIOS:
    case RECEIVE_PORTFOLIO_ERRORS:
      return { ...state, portfolioLoader: false };
    case START_PENDING:
      return { ...state, pending: { ...state.pending, [action.key]: true } };
    case STOP_PENDING: {
      const { [action.key]: _, ...pending } = state.pending;
      return { ...state, pending };
    }
    case LOGOUT_CURRENT_USER:
      return _nullState;
    default:
      return state;
  }
};
