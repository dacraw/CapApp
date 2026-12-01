class CreateDailyPrices < ActiveRecord::Migration[8.0]
  def change
    create_table :daily_prices do |t|
      t.references :stock, null: false, foreign_key: true
      t.date :date, null: false
      t.decimal :open, precision: 12, scale: 4, null: false
      t.decimal :close, precision: 12, scale: 4, null: false
      t.timestamps
    end

    add_index :daily_prices, [:stock_id, :date], unique: true
  end
end
