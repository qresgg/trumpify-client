import { setData } from '../../../lib/redux/data/dataSlice';
import { changeAvatar, changeUserName } from '../../../services/user.service';
import { isValidUserName } from '../../../lib/regexp';

const changeAvaUserName = async (data, getData, dispatch, setMessage) => {
    // Read the latest Redux state after each request, not the old form snapshot.
    const user = getData().user;
    if (!user?._id) return false;

    const updateUser = (updates) => {
        const current = getData();
        if (current.user?._id !== user._id) return;
        dispatch(setData({ ...current, user: { ...current.user, ...updates } }));
    };

    try {
        setMessage({ success: '', error: '' });
        const nameChanged = data.userName !== user.user_name;
        if (nameChanged && !isValidUserName(data.userName)) {
            setMessage({ success: '', error: 'Invalid username' });
            return false;
        }

        if (!data.avatar && !nameChanged) {
            setMessage({ success: 'No changes to save', error: '' });
            return true;
        }

        if (data.avatar) {
            const res = await changeAvatar(data.avatar);
            updateUser({ user_avatar_url: res.avatarUrl });
        }
        if (nameChanged) {
            await changeUserName({ user_name: data.userName });
            updateUser({ user_name: data.userName });
        }
        setMessage({ success: 'Profile has been updated', error: '' });
        return true;
    } catch (error) {
        setMessage({ success: '', error: error.message || 'Unable to update profile' });
        console.error('Profile update error', error);
        return false;
    }
};

export { changeAvaUserName };
