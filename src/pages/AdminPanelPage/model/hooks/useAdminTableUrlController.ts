import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  AdminTableEntity,
  AdminTableState,
  serializeAdminTableUrlState,
  updateAdminTableUrlState,
} from '../adminTableUrlState';

const SEARCH_DEBOUNCE_MS = 300;

type AdminTableUrlController<TEntity extends AdminTableEntity> = {
  state: AdminTableState<TEntity>;
  searchDraft: string;
  setSearchDraft: Dispatch<SetStateAction<string>>;
  updateState: (changes: Partial<AdminTableState<TEntity>>) => void;
};

const useAdminTableUrlController = <TEntity extends AdminTableEntity>(
  parseState: (searchParams: URLSearchParams) => AdminTableState<TEntity>,
): AdminTableUrlController<TEntity> => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState('');
  const state = useMemo(() => parseState(searchParams), [parseState, searchParams]);

  const updateState = useCallback(
    (changes: Partial<AdminTableState<TEntity>>) => {
      const nextState = updateAdminTableUrlState(state, changes);
      setSearchParams(serializeAdminTableUrlState(nextState, searchParams));
    },
    [searchParams, setSearchParams, state],
  );

  useEffect(() => {
    setSearchDraft(state.search);
  }, [state.search]);

  useEffect(() => {
    if (searchDraft === state.search) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      updateState({ search: searchDraft });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [searchDraft, state.search, updateState]);

  return {
    state,
    searchDraft,
    setSearchDraft,
    updateState,
  };
};

export default useAdminTableUrlController;
