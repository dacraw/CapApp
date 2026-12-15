class Api::WatchedStocksController < ApplicationController
    before_action :require_login

    def create
        # only the user's own watchlists can be changed
        watchlist = current_user.watchlists.find_by(id: watched_stock_params[:watchlist_id])
        return render json: ["Watchlist not found"], status: 404 unless watchlist

        @watched_stock = watchlist.watched_stocks.new(stock_id: watched_stock_params[:stock_id])
        if @watched_stock.save
            render :default
        else
            render json: @watched_stock.errors.full_messages, status: 422
        end
    end

    def destroy
        @watched_stock = WatchedStock.where(watchlist: current_user.watchlists).find_by(id: params[:id])
        return render json: ["Watched stock not found"], status: 404 unless @watched_stock

        if @watched_stock.destroy
            render :default
        else
            render json: @watched_stock.errors.full_messages, status: 422
        end
    end


    def watched_stock_params
        params.require(:watched_stock).permit(:stock_id, :watchlist_id)
    end
end