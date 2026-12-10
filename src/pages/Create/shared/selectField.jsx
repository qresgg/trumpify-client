import useRegions from "../../../hooks/global/meta/useRegions";
import {
    customOptionCountry,
    customSingleValueCountry
} from './utils/customRenderItem';
import { customSelectStyles } from "./utils/customStyles";
import { Controller } from "react-hook-form";
import Select from 'react-select';

export default function SelectField({
                                        required = null,
                                        name,
                                        control,
                                        inputId = undefined
                                    }) {
    const { regions, loading: regionsLoading, error: regionsError } = useRegions();

    return (
        <>
            {regionsLoading ? (
                <div>Regions is loading...</div>
            ) : regionsError ? (
                <div className="error">{regionsError}</div>
            ) : (
                <Controller
                    control={control}
                    name={name}
                    rules={{ required }}
                    render={({ field }) => (
                        <Select
                            menuPlacement="top"
                            maxMenuHeight={250}
                            inputId={inputId}
                            classNamePrefix="customSelect"
                            value={field.value}
                            onChange={field.onChange}
                            options={regions}
                            components={{
                                Option: customOptionCountry,
                                SingleValue: customSingleValueCountry,
                            }}
                            placeholder="Select your region"
                            isSearchable={false}
                            styles={customSelectStyles}
                        />
                    )}
                />
            )}
        </>
    );
}