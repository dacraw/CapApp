@stocks.each do |stock|
    json.set! stock.symbol do
        json.extract! stock, :symbol, :company, :id

        if (prices = @prices[stock.id])
            json.price prices[:price]
            json.percentageChange prices[:percentage_change]
            json.priceDate prices[:date]
        end
    end
end
