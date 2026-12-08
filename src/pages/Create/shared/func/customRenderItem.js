import React from 'react';
import { components } from 'react-select';

const flagStyle = {
    width: 20,
    height: 14,
    objectFit: 'cover',
    borderRadius: 2,
    flexShrink: 0,
};

const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
};

const textStyle = {
    fontSize: 14,
    fontWeight: 600,
    color: '#ffffff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
};

const optionTextStyle = {
    ...textStyle,
    color: 'inherit',
};

const customOptionCountry = (props) => {
    const { data } = props;

    return (
        <components.Option {...props}>
            <div style={rowStyle}>
                <img
                    src={`https://flagcdn.com/16x12/${data.code.toLowerCase()}.png`}
                    alt={data.country}
                    style={flagStyle}
                />
                <span style={optionTextStyle}>{data.country}</span>
            </div>
        </components.Option>
    );
};

const customSingleValueCountry = (props) => {
    const { data } = props;

    return (
        <components.SingleValue {...props}>
            <div style={rowStyle}>
                <img
                    src={`https://flagcdn.com/16x12/${data.code.toLowerCase()}.png`}
                    alt={data.country}
                    style={flagStyle}
                />
                <span style={textStyle}>{data.country}</span>
            </div>
        </components.SingleValue>
    );
};

const customOptionGenre = (props) => {
    const { data } = props;

    return (
        <components.Option {...props}>
            <span style={optionTextStyle}>{data.name}</span>
        </components.Option>
    );
};

const customSingleValueGenre = (props) => {
    const { data } = props;

    return (
        <components.SingleValue {...props}>
            <span style={textStyle}>{data.name}</span>
        </components.SingleValue>
    );
};

export {
    customOptionCountry,
    customOptionGenre,
    customSingleValueCountry,
    customSingleValueGenre,
};