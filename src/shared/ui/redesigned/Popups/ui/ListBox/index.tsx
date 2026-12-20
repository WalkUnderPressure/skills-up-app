import { Fragment, ReactNode } from 'react';
import {
  Listbox as HListBox,
  ListboxOption as HListboxOption,
  ListboxOptions as HListboxOptions,
  ListboxButton as HListboxButton,
  Label as HListboxLabel,
} from '@headlessui/react';

import { Button } from '~/shared/ui/redesigned/Button';
import classNames from '~/shared/lib/classNames';
import { mapDirectionToClass } from '../../styles/mapDirectionToClass';
import { PopupDirection } from '../../types';
import DoubleArrow from '~/shared/assets/icons/double-arrow.svg';
import cls from './ListBox.module.scss';
import popupCls from '../../styles/popup.module.scss';

export type ListBoxItem<T = string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

export type ListBoxProps<T = string> = {
  items?: Array<ListBoxItem<T>>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
  readOnly?: boolean;
  direction?: PopupDirection;
  label?: string;
} & PropsWithClassName &
  PropsWithDataTestId;

const ListBox = <T extends string = string>(props: ListBoxProps<T>) => {
  const { defaultValue, onChange, disabled, readOnly, ['data-testid']: dataTestId } = props;
  const { direction = 'bottom-right', label } = props;
  const { className, items = [], value } = props;

  const optionsClasses = [mapDirectionToClass[direction], popupCls['popup-content']];
  const selectedValue = value ?? defaultValue;
  const isDisabled = disabled || readOnly;

  const valueToShow = items.find(({ value: itemValue }) => itemValue === selectedValue);

  return (
    <HListBox
      disabled={isDisabled}
      as="div"
      className={classNames(cls['list-box'], {}, [className, popupCls['popup-box']])}
      value={value}
      onChange={onChange}
    >
      {label && <HListboxLabel className={classNames(cls.label)}>{label}</HListboxLabel>}

      <div className={classNames(cls['btn-wrapper'])}>
        <HListboxButton disabled={isDisabled} as={Fragment} data-testid={dataTestId}>
          <Button disabled={isDisabled} className={cls['trigger-btn']}>
            {valueToShow?.label ?? '...'}

            <DoubleArrow />
          </Button>
        </HListboxButton>

        <HListboxOptions as="ul" className={classNames(cls.options, {}, optionsClasses)}>
          {items.map((item) => (
            <HListboxOption
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              as={Fragment}
            >
              {({ focus, selected }) => (
                <li
                  className={classNames(cls.item, {
                    [cls.focus]: focus,
                    [cls.disabled]: item.disabled,
                    [cls.selected]: !focus && selected,
                  })}
                >
                  {item.label}
                </li>
              )}
            </HListboxOption>
          ))}
        </HListboxOptions>
      </div>
    </HListBox>
  );
};

export default ListBox;
