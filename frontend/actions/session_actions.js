import * as APIUtil from '../util/session_api_util';
import { trackPending } from './pendingActions';

export const RECEIVE_CURRENT_USER = 'RECEIVE_CURRENT_USER';
export const RECEIVE_SESSION_ERRORS = 'RECEIVE_SESSION_ERRORS';
export const LOGOUT_CURRENT_USER = 'LOGOUT_CURRENT_USER';
export const CLEAR_SESSION_ERRORS = 'CLEAR_SESSION_ERRORS';

const receiveCurrentUser = user => {
    return ({
        type: RECEIVE_CURRENT_USER,
        user
    })
}

const receiveSessionErrors = errors => {
    return ({
        type: RECEIVE_SESSION_ERRORS,
        errors
    })
}

const logoutCurrentUser = () => {
    return ({
        type: LOGOUT_CURRENT_USER,
    })
}

export const login = (formUser, pendingKey = 'login') => dispatch => {
    return trackPending(dispatch, pendingKey, APIUtil.login(formUser)
        .then(
            user => dispatch(receiveCurrentUser(user)),
            errs => dispatch(receiveSessionErrors(errs.responseJSON))
        ))
}

export const demoLogin = () => login({ username: 'demo@demo.demo', password: 'password' }, 'demoLogin');

export const signup = formUser => dispatch => {
    return trackPending(dispatch, 'signup', APIUtil.signup(formUser)
        .then(
            user => dispatch(receiveCurrentUser(user)),
            errs => dispatch(receiveSessionErrors(errs.responseJSON))
        ))
}

export const logout = () => dispatch => {
    return trackPending(dispatch, 'logout', APIUtil.logout()
        .then(
            () => dispatch(logoutCurrentUser())))
}
