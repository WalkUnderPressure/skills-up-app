import { createEntityAdapter, PayloadAction } from '@reduxjs/toolkit';

import { StoreStateSchema } from '~/app/providers/StoreProvider';
import { Post, PostTagsKey } from '~/entities/Post';
import { fetchPostRecommendations } from '../services/fetchPostRecommendations';
import PostRecommendationsSchema from '../types/PostRecommendationsSchema';
import { buildAppSlice } from '~/shared/lib/store';

const recommendationsAdapter = createEntityAdapter({
  selectId: (post: Post) => post.id,
});

const initialState: PostRecommendationsSchema = {
  ids: [],
  entities: {},
  error: '',
  isLoading: false,
};

export const getPostRecommendations = recommendationsAdapter.getSelectors<StoreStateSchema>(
  (state) => {
    return state?.postPage?.postRecommendations || initialState;
  },
);

const postRecommendationsSlice = buildAppSlice({
  name: 'postRecommendationsSlice',
  initialState: recommendationsAdapter.getInitialState(initialState),
  reducers: {
    updatePostMeta: (
      state,
      action: PayloadAction<{ id: string; title: string; tags: Array<PostTagsKey> }>,
    ) => {
      recommendationsAdapter.updateOne(state, {
        id: action.payload.id,
        changes: {
          title: action.payload.title,
          tags: action.payload.tags,
        },
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostRecommendations.pending, (state) => {
        state.isLoading = true;
        state.error = '';
      })
      .addCase(fetchPostRecommendations.fulfilled, (state, action) => {
        const posts = action.payload;

        state.isLoading = false;
        state.error = '';

        recommendationsAdapter.setAll(state, posts);
      })
      .addCase(fetchPostRecommendations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  reducer: postRecommendationsReducer,
  actions: postRecommendationsActions,
  useActions: usePostRecommendationsActions,
} = postRecommendationsSlice;
