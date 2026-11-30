class Api::StocksController < ApplicationController
    def show
        @stock = Stock.find_by(symbol: params[:symbol].upcase) # to upcase ; db is case sensitive
        return render json: ["Stock #{params[:symbol]} not found"], status: 404 unless @stock

        @quote = @stock.cached_quote
        if @quote.nil? || @quote.time_series.length < 2
            return render json: ["Price data for #{@stock.symbol} is unavailable right now"], status: 503
        end

        render :show
    end

    def index
        @stocks = Stock.where(symbol: ['META', "MSFT", "AAPL", "GOOG"])
        render :index
    end
end
