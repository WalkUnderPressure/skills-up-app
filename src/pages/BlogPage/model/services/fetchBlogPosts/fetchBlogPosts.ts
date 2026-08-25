import {
  getBlogPostsLimit,
  getBlogPostsPage,
  getBlogPostsSearch,
  getBlogPostsSearchTag,
  getBlogPostsSortField,
  getBlogPostsSortOrder,
} from '../../selectors/blogPageSelectors';
import BlogSearchParamsMap from '../../mappers/BlogSearchParamsMap';
import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { addQueryParams } from '~/shared/lib/url/addQueryParams';
import { Post, PostTagsMap } from '~/entities/Post';
import { postsApiRoutes } from '~/entities/Post';

type FetchBlogPostsParams = {
  // page?: number;
  replace?: boolean;
};

export const [fetchBlogPosts, useFetchBlogPosts] = buildAppAsyncThunk<
  Array<Post>,
  FetchBlogPostsParams | undefined,
  string
>('blogPage/fetchBlogPosts', async (_, thunkApi) => {
  const { extra, rejectWithValue, getState } = thunkApi;

  const state = getState();

  // pagination
  const limit = getBlogPostsLimit(state);
  const page = getBlogPostsPage(state);

  // filters
  const sortField = getBlogPostsSortField(state);
  const sortOrder = getBlogPostsSortOrder(state);
  const search = getBlogPostsSearch(state);
  const searchTag = getBlogPostsSearchTag(state);

  try {
    addQueryParams({
      [BlogSearchParamsMap.sort.name]: sortField,
      [BlogSearchParamsMap.order.name]: sortOrder,
      [BlogSearchParamsMap.search.name]: search,
      [BlogSearchParamsMap.tag.name]: searchTag,
    });

    // TODO: Think how to be with query params
    const response = await extra.api.get<Array<Post>>(
      postsApiRoutes.filter({
        _limit: limit,
        _page: page,
        _sort: sortField,
        _order: sortOrder,
        tags: searchTag === PostTagsMap.ALL ? undefined : searchTag,
        q: search,
      }),
    );

    if (!response.data) {
      throw new Error();
    }

    return response.data;
  } catch (e) {
    return rejectWithValue('error');
  }
});
