import Select, { SingleValue } from 'react-select';
import clsx from 'clsx';
import css from './custom-select.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  placeholder?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  className?: string;
}

const CustomSelect = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  isClearable = true,
  isSearchable = true,
  className,
}: CustomSelectProps) => {
  const handleChange = (selected: SingleValue<SelectOption>) => {
    onChange(selected);
  };

  return (
    <Select<SelectOption>
      className={clsx(css.selectWrapper, className)}
      classNamePrefix="foodies-select"
      placeholder={placeholder}
      options={options}
      value={value}
      onChange={handleChange}
      isClearable={isClearable}
      isSearchable={isSearchable}
    />
  );
};

export default CustomSelect;
