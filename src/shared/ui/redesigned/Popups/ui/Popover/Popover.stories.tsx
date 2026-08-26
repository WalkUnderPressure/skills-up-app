/* eslint-disable i18next/no-literal-string */
import { Meta, StoryObj } from '~/shared/lib/storybook/types';

import withOverriddenThemes from '~/shared/config/storybook/helpers/withOverriddenThemes';
import { Button } from '~/shared/ui/redesigned/Button';
import Popover from '.';

const meta = {
  title: 'Shared/Deprecated/Popups/Popover',
  component: Popover,
  args: {
    trigger: <Button variant="fill">Open</Button>,
    children: <span>Some content</span>,
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light = {} satisfies Story;

export const Dark = withOverriddenThemes({})() satisfies Story;
