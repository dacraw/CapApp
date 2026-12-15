import React from 'react'
import {useSelector, useDispatch} from 'react-redux'
import {deleteWatchedStock} from '../../actions/watchedStockActions'
import Spinner from '../other/Spinner'
import WatchlistRowSkeleton from './WatchlistRowSkeleton'

export default ({watchedStock}) => {
    const stockInfo = useSelector(state => state.entities.stocks[watchedStock.symbol])
    const stocksLoading = useSelector(state => state.loading.stocksLoader !== false)
    const isDeleting = useSelector(state => !!state.loading.pending[`deleteWatchedStock:${watchedStock.id}`])
    const dispatch = useDispatch();
    if (!stockInfo) return stocksLoading ? <WatchlistRowSkeleton /> : null
    const formatMoney = (number, decPlaces, decSep, thouSep) => {
        decPlaces = isNaN(decPlaces = Math.abs(decPlaces)) ? 2 : decPlaces,
        decSep = typeof decSep === "undefined" ? "." : decSep;
        thouSep = typeof thouSep === "undefined" ? "," : thouSep;
        var sign = number < 0 ? "-" : "";
        var i = String(parseInt(number = Math.abs(Number(number) || 0).toFixed(decPlaces)));
        var j = (j = i.length) > 3 ? j % 3 : 0;
        
        return sign +
            (j ? i.substr(0, j) + thouSep : "") +
            i.substr(j).replace(/(\decSep{3})(?=\decSep)/g, "$1" + thouSep) +
            (decPlaces ? decSep + Math.abs(number - i).toFixed(decPlaces).slice(2) : "");
    }
    return (
        <tr className={`watchlist-stock ${isDeleting ? 'is-pending' : ''}`}>
            <td>{stockInfo.symbol}</td>
            <td>{stockInfo.company}</td>
            <td>${formatMoney(stockInfo.price,2,".",",")}</td>
            <td>{stockInfo.percentageChange}%</td>
            <td>
                <button onClick={() => dispatch(deleteWatchedStock(watchedStock.id))} type="button" disabled={isDeleting}>
                    {isDeleting ? <Spinner label="Removing stock" /> : "X"}
                </button>
            </td>
        </tr>
    )
};