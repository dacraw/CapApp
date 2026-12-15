class Api::StocksController < ApplicationController
    def show
        @stock = Stock.find_by(symbol: params[:symbol].upcase) # to upcase ; db is case sensitive
        return render json: ["Stock #{params[:symbol]} not found"], status: 404 unless @stock

        @prices = @stock.latest_prices
        if @prices.nil?
            return render json: ["Price data for #{@stock.symbol} is unavailable right now"], status: 503
        end

        render :show
    end

    def index
        @stocks = Stock.order(:symbol)
        @prices = Stock.latest_prices_by_stock_id
        render :index
    end
end
