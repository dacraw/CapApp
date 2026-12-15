import * as WSU from '../util/watchedStocksUtil'
import { trackPending } from './pendingActions'

export const RECEIVE_WATCHED_STOCK = "RECEIVE_WATCHED_STOCK";
export const REMOVE_WATCHED_STOCK = "REMOVE_WATCHED_STOCK";

const receiveWatchedStock = stock => ({
    type: RECEIVE_WATCHED_STOCK,
    stock
});

const removeWatchedStock = watchedStock => ({
    type: REMOVE_WATCHED_STOCK,
    watchedStock
});

export const createWatchedStock = watched_stock => dispatch => {
    return trackPending(dispatch, 'addWatchedStock', WSU.createWatchedStock(watched_stock)
        .then(
            res => dispatch(receiveWatchedStock(res))
        ))
};

export const deleteWatchedStock = watchedStockID => dispatch => {
    return trackPending(dispatch, `deleteWatchedStock:${watchedStockID}`, WSU.deleteWatchedStock(watchedStockID)
        .then(
            (res) => dispatch(removeWatchedStock(res))
        ))
};