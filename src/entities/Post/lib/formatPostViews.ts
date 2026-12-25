export const formatPostViews = (views: number | null | undefined, emptyLabel: string): string =>
  views == null ? emptyLabel : String(views);
