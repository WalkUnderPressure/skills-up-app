/* eslint-disable i18next/no-literal-string */
import { Meta, StoryObj } from '~/shared/lib/storybook/types';

import withOverriddenThemes from '~/shared/config/storybook/helpers/withOverriddenThemes';
import { Button } from '~/shared/ui/redesigned/Button';
import Dropdown, { DropdownItem } from '.';

const fn = (index: number | string) => () => console.info(`click on: ${index}`);

const ITEMS: Array<DropdownItem> = [
  {
    id: 1,
    content: 'one',
    onClick: fn(1),
  },
  {
    id: 2,
    content: 'two',
    disabled: true,
    onClick: fn(2),
  },
  {
    id: 3,
    content: 'three',
    onClick: fn(3),
  },
];

const meta = {
  title: 'Shared/Redesigned/Popups/Dropdown',
  component: Dropdown,
  args: {
    trigger: <Button variant="fill">Open</Button>,
    items: ITEMS,
  },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light = {} satisfies Story;

export const Dark = withOverriddenThemes({})() satisfies Story;
