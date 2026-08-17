// Minimal query-cache-free stand in. The project doesn't include @tanstack/react-query
// as a dependency, so this exposes a tiny helper with the same "queryClient" naming the
// rest of the app expects, without requiring the extra package.
export const queryClient = {
  invalidateQueries: () => {},
  setQueryData: () => {},
  getQueryData: () => undefined,
};
