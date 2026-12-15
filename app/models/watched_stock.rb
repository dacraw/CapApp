class WatchedStock < ApplicationRecord
    belongs_to :watchlist
    belongs_to :stock

    validates :stock_id, uniqueness: { scope: :watchlist_id, message: "is already on this watchlist" }
end
