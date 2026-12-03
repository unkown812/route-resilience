export interface DatasetMeta {
  label: string;
  shortLabel: string;
  source: string;
  date: string;
}

/**
 * Demo dataset catalogue shared by the dashboard header and the sidebar so the
 * region label and sensor cannot disagree.
 */
export const datasetMeta: Record<string, DatasetMeta> = {
  mumbai_monsoon_2026: {
    label: "Mumbai Metropolitan Region",
    shortLabel: "Mumbai Monsoon 2026",
    source: "Sentinel-2 L2A",
    date: "14 May 2026",
  },
  delhi_ncr_2025: {
    label: "Delhi NCR Ring Road",
    shortLabel: "Delhi Ring Road 2025",
    source: "Sentinel-2 L2A",
    date: "02 Nov 2025",
  },
  uttarakhand_landslides_2025: {
    label: "Uttarakhand Hill Corridors",
    shortLabel: "Uttarakhand Hills 2025",
    source: "Cartosat-3",
    date: "18 Sep 2025",
  },
};

export const defaultDatasetKey = "mumbai_monsoon_2026";

export function getDatasetMeta(key: string): DatasetMeta {
  return datasetMeta[key] ?? datasetMeta[defaultDatasetKey];
}
