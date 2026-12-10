export const customSelectStyles = {
    control: (base, state) => ({
        ...base,
        minHeight: '46px',
        backgroundColor: '#151717',
        border: `1px solid ${state.isFocused ? '#1ED760' : '#383b3a'}`,
        borderRadius: '12px',
        boxShadow: 'none',
        cursor: 'pointer',
        paddingLeft: '4px',
        paddingRight: '4px',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        '&:hover': {
            borderColor: state.isFocused ? '#1ED760' : '#6a706d',
        },
    }),

    valueContainer: (base) => ({
        ...base,
        padding: '0 8px',
        display: 'flex',
        alignItems: 'center',
        minHeight: '44px',
    }),

    singleValue: (base) => ({
        ...base,
        margin: 0,
        color: '#ffffff',
        maxWidth: 'calc(100% - 8px)',
    }),

    placeholder: (base) => ({
        ...base,
        color: '#969b98',
        fontSize: '14px',
        margin: 0,
    }),

    input: (base) => ({
        ...base,
        color: '#ffffff',
        margin: 0,
        padding: 0,
    }),

    indicatorSeparator: () => ({
        display: 'none',
    }),

    dropdownIndicator: (base, state) => ({
        ...base,
        color: '#b3b3b3',
        padding: '8px',
        transition: 'transform 0.2s ease, color 0.2s ease',
        transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
        '&:hover': {
            color: '#ffffff',
        },
    }),

    menu: (base) => ({
        ...base,
        backgroundColor: '#191c1a',
        border: '1px solid #383b3a',
        borderRadius: '12px',
        overflow: 'hidden',
        marginTop: '6px',
        zIndex: 20,
    }),

    menuList: (base) => ({
        ...base,
        paddingTop: 6,
        paddingBottom: 6,
    }),

    option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected
            ? 'rgba(30, 215, 96, 0.18)'
            : state.isFocused
                ? 'rgba(255, 255, 255, 0.06)'
                : 'transparent',
        color: '#ffffff',
        padding: '10px 12px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 600,
        '&:active': {
            backgroundColor: 'rgba(30, 215, 96, 0.22)',
        },
    }),
};