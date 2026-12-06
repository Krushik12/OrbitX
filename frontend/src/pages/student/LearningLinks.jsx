import React, { useState, useEffect } from 'react';
import { learningLinkService, moduleService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineLink, HiOutlineExternalLink, HiOutlineSearch } from 'react-icons/hi';

const LearningLinks = () => {
  const [loading, setLoading] = useState(true);
  const [links, setLinks] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [linksRes, modRes] = await Promise.allSettled([
          learningLinkService.getAll(),
          moduleService.getAll(),
        ]);
        if (linksRes.status === 'fulfilled') setLinks(linksRes.value.data || []);
        if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
      } catch (err) {
        console.error('Error fetching learning links:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredLinks = links.filter((link) => {
    const matchesModule = selectedModule === 'ALL' || String(link.module_id) === String(selectedModule);
    const matchesSearch =
      link.title?.toLowerCase().includes(search.toLowerCase()) ||
      link.url?.toLowerCase().includes(search.toLowerCase());
    return matchesModule && matchesSearch;
  });

  if (loading) return <LoadingSpinner text="Loading learning links..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Learning & Reference Links
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Explore curated documentation, tutorials, and recorded video links by module
        </p>
      </div>

      {/* Filter bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search tutorial title or URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Module:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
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
      </Card>

      {/* Links List */}
      {filteredLinks.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineLink className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No learning links found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLinks.map((item) => (
            <Card key={item.link_id} className="flex flex-col justify-between hover:border-primary-400">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="purple">Module #{item.module_id}</Badge>
                  <HiOutlineExternalLink className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {item.title}
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate mt-2 bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-100 dark:border-slate-800">
                  {item.url}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/80">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-block"
                >
                  <Button variant="primary" size="sm" className="w-full" icon={HiOutlineExternalLink}>
                    Open Link
                  </Button>
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LearningLinks;
