import { Meta, StoryObj } from '~/shared/lib/storybook/types';

import withOverriddenThemes from '~/shared/config/storybook/helpers/withOverriddenThemes';
// { BlogPageGreetingProps }
import BlogPageGreeting from '.';

const meta = {
  title: 'Features/BlogPageGreeting',
  component: BlogPageGreeting,
  args: {},
} satisfies Meta<typeof BlogPageGreeting>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light = {} satisfies Story;

export const Dark = withOverriddenThemes({})() satisfies Story;
