class Api::WatchlistsController < ApplicationController
    before_action :require_login, only: [:create, :destroy]

    # business news
    def index
        @watchlists = Watchlist.where(user_id: current_user).order(updated_at: :desc)
        
        render :index
    end

    def create
        @watchlist = Watchlist.new(watchlist_params)
        @watchlist.user_id = current_user.id
        
        if @watchlist.save
            render :create
        else
            render json: @watchlist.errors.full_messages, status: 422
        end
    end

    def destroy
        # only the user's own watchlists, so one can't be deleted by guessing its id
        @watchlist = current_user.watchlists.find_by(id: params[:id])
        return render json: ["Watchlist not found"], status: 404 unless @watchlist

        if @watchlist.destroy
            render :destroy
        else
            render json: @watchlist.errors.full_messages, status: 422
        end
    end

    def watchlist_params
        params.require(:watchlist).permit(:user_id, :title)
    end
end