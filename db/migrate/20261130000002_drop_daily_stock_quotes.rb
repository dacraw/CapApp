# Replaced by daily_prices. This table only cached raw Alpha Vantage responses.
class DropDailyStockQuotes < ActiveRecord::Migration[8.0]
  def change
    drop_table :daily_stock_quotes do |t|
      t.bigint "stock_id"
      t.json "data"
      t.datetime "date_start", precision: nil
      t.datetime "date_end", precision: nil
      t.timestamps
      t.index ["stock_id"], name: "index_daily_stock_quotes_on_stock_id"
    end
  end
end
