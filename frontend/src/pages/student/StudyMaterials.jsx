import React, { useState, useEffect } from 'react';
import { resourceService, moduleService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineDocumentText,
  HiOutlineDownload,
  HiOutlineSearch,
  HiOutlineVideoCamera,
  HiOutlineDocument,
} from 'react-icons/hi';

const StudyMaterials = () => {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState([]);
  const [modules, setModules] = useState([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resRes, modRes] = await Promise.allSettled([
          resourceService.getAll(),
          moduleService.getAll(),
        ]);
        if (resRes.status === 'fulfilled') setResources(resRes.value.data || []);
        if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
      } catch (err) {
        console.error('Error fetching materials:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredResources = resources.filter((item) => {
    const matchesType = typeFilter === 'ALL' || item.resource_type === typeFilter;
    const matchesModule = moduleFilter === 'ALL' || String(item.module_id) === String(moduleFilter);
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.module_name?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesModule && matchesSearch;
  });

  const getResourceIcon = (type) => {
    switch (type) {
      case 'VIDEO':
        return HiOutlineVideoCamera;
      case 'PDF':
        return HiOutlineDocumentText;
      default:
        return HiOutlineDocument;
    }
  };

  const getBadgeVariant = (type) => {
    switch (type) {
      case 'PDF':
        return 'red';
      case 'VIDEO':
        return 'purple';
      case 'NOTES':
        return 'green';
      default:
        return 'blue';
    }
  };

  if (loading) return <LoadingSpinner text="Loading study materials..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Study Materials & Handouts
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Download and view lecture notes, slides, lab exercises, and reference videos
        </p>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="relative w-full lg:w-72">
            <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Type:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="ALL">All Types</option>
                <option value="PDF">PDF</option>
                <option value="VIDEO">VIDEO</option>
                <option value="NOTES">NOTES</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Module:</span>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="ALL">All Modules</option>
                {modules.map((m) => (
                  <option key={m.module_id} value={m.module_id}>
                    {m.module_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Materials List */}
      {filteredResources.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineDocumentText className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No study materials found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((item) => {
            const Icon = getResourceIcon(item.resource_type);
            const fileUrl = item.resource_url?.startsWith('http')
              ? item.resource_url
              : `${UPLOADS_BASE_URL}/${item.resource_url}`;

            return (
              <Card key={item.resource_id} className="flex flex-col justify-between hover:border-primary-400">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant={getBadgeVariant(item.resource_type)}>
                      {item.resource_type || 'PDF'}
                    </Badge>
                    <span className="text-xs text-slate-400 truncate max-w-[130px]">
                      {item.module_name || 'Module'}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-700/60 text-primary-600 dark:text-primary-400 shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80 text-[11px] text-slate-400">
                    Uploaded by: <span className="font-semibold text-slate-600 dark:text-slate-300">{item.uploaded_by_name || 'Faculty'}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/80">
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block">
                    <Button variant="outline" size="sm" className="w-full" icon={HiOutlineDownload}>
                      View / Download Handout
                    </Button>
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudyMaterials;
