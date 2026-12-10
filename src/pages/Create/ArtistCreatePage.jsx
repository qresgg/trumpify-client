import styles from './styles/create.artistPage.module.scss'
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Mic, ShieldCheck, Music2 } from 'lucide-react';
import { useMessage } from '../../hooks/global/useMessage';
import { setData as setReduxData } from '../../lib/redux/data/dataSlice';
import InputField from './shared/inputField';
import SelectField from './shared/selectField';
import { artistHandler } from './utils/artist.handler';

export default function ArtistPageCreate () {
    const dispatch = useDispatch();
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, control } = useForm();
    const { message, setMessage } = useMessage();
    const onSubmit = artistHandler(dispatch, setMessage, reset, setReduxData);

    return (
        <div className={styles['createArtist']}>
            <div className={styles['createArtist__container']}>
                <div className={styles['createArtist__header']}>
                    <div className={styles['createArtist__headerContent']}>
                        <div className={styles['createArtist__eyebrow']}>
                            <Music2 size={16}/> Artist studio
                        </div>
                        <h1>Become a new <span className='green-label'>artist.</span></h1>
                        <p>Create your artist profile and start releasing music on Trumpify.</p>
                    </div>
                    <div className={styles['createArtist__art']} aria-hidden='true'>
                        <Mic strokeWidth={1.25}/>
                    </div>
                </div>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {message.error && <p role='alert' className={`error ${styles['createArtist__message']}`}>{message.error}</p>}
                    {message.success && <p role='status' className={`success ${styles['createArtist__message']}`}>{message.success}</p>}
                    <div className={styles['createArtist__main']}>
                        <div className={styles['createArtist__mainContainer']}>
                            <InputField
                                className={styles['createArtist__mainItem']}
                                label={'Artist pseudonym'}
                                name={'artistName'}
                                id={'artist-create-name'}
                                placeholder={'e.g. The Weeknd'}
                                required={'Artist name required'}
                                register={register}
                                errors={errors} />
                            <InputField
                                className={styles['createArtist__mainItem']}
                                label={'Biography'}
                                name={'bio'}
                                id={'artist-create-bio'}
                                placeholder={'Tell listeners about yourself and your music...'}
                                required={'Artist must have biography'}
                                register={register}
                                type='textarea'
                                errors={errors} />
                            <div className={styles['createArtist__passwords']}>
                                <InputField
                                    className={styles['createArtist__mainItem']}
                                    label={'Your password'}
                                    name={'password'}
                                    id={'artist-create-password'}
                                    placeholder={'Enter your password'}
                                    required={'Password is required'}
                                    register={register}
                                    type={'password'}
                                    errors={errors} />
                                <InputField
                                    className={styles['createArtist__mainItem']}
                                    label={'Confirm password'}
                                    name={'confirmPassword'}
                                    id={'artist-create-confirm'}
                                    placeholder={'Confirm your password'}
                                    required={'Password confirmation is required'}
                                    register={register}
                                    type={'password'}
                                    errors={errors} />
                            </div>
                            <InputField
                                className={styles['createArtist__mainItem']}
                                label={'Region'}
                                name={'region'}
                                id={'artist-create-region'}
                                required={'Region is required'}
                                register={register}
                                component={<SelectField
                                    control={control}
                                    name={'region'}
                                    inputId={'artist-create-region'}
                                    required={'Region is required'}
                                />}
                                errors={errors} />
                            <label className={styles['createArtist__privacy']}>
                                <div className={styles['createArtist__privacyIcon']}>
                                    <ShieldCheck size={23}/>
                                </div>
                                <div className={styles['createArtist__privacyInfo']}>
                                    <span>Privacy of Region</span>
                                    <p>Keep your region hidden on your artist profile.</p>
                                </div>
                                <div className={styles['createArtist__switch']}>
                                    <input type='checkbox' {...register('privacy')}/>
                                    <span aria-hidden='true'></span>
                                </div>
                            </label>
                            {errors.privacy && <p className='error'>{errors.privacy.message}</p>}
                        </div>
                        <div className={styles['createArtist__submitButton']}>
                            <button type='submit' disabled={isSubmitting}>
                                {isSubmitting ? 'Creating artist...' : 'Create Artist'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}
