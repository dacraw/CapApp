import React, { Component } from 'react'
import PendingButton from '../other/PendingButton'

export default class SidebarNewWatchlistComponent extends Component {
    constructor(props){
        super(props)
        this.state = {
            title: "",
        }
        this.handleChange = this.handleChange.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
        this.hide = this.hide.bind(this);
    }

    componentDidUpdate(prevProps, prevState){
        if (Object.keys(prevProps.watchlists).length !== Object.keys(this.props.watchlists).length){
            document.querySelector('#add-new-watchlist').style.display = "none";
            this.setState({
                title: "",
            });        
        }
    }

    handleChange(e){
        e.preventDefault();
        this.setState({
            [e.currentTarget.getAttribute('name')]: e.currentTarget.value,
        })
    }
    handleSubmit(e){
        e.preventDefault();
        
        this.props.createWatchlist(this.state);
    }
    hide(){
        document.querySelector('#add-new-watchlist').style.display = "none";
        this.props.clearWatchlistErrors();
    }
    render() {
        const {errors, isCreating} = this.props;

        return (
            <div className="add-new-watchlist" id="add-new-watchlist">
                <form onSubmit={this.handleSubmit}>
                    <div className="two-col top">
                        <i className="fas fa-lightbulb"></i>
                        <input onChange={this.handleChange} value={this.state.title} type="text" name="title" placeholder="Watchlist Title" aria-label="Watchlist title" />
                    </div>
                    <div className="two-col bottom">
                        <button type="button" onClick={this.hide} className="cancel">Cancel</button>
                        <PendingButton className="create-watchlist generic" type="submit" pending={isCreating} pendingText="Creating…">Create</PendingButton>
                    </div>
                    <ul className="new-watchlist-errors">
                        {(Object.values(errors).length) ? Object.values(errors).map(error => <li>{error}</li>) : ""}
                    </ul>
                </form>
            </div>
        )
    }
}
