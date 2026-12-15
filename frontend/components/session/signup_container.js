import {connect} from 'react-redux';
import Signup from './signup';
import {signup, demoLogin, CLEAR_SESSION_ERRORS} from '../../actions/session_actions'


const mapStateToProps = state => ({
    errors: Object.values(state.errors.session),
    pending: state.loading.pending,
});
const mapDispatchToProps = dispatch => {
    return ({
        submit: formUser => dispatch(signup(formUser)),
        clearErrors: () => dispatch({type: CLEAR_SESSION_ERRORS}),
        demoUser: () => dispatch(demoLogin()),
    })
}

export default connect(mapStateToProps, mapDispatchToProps)(Signup);